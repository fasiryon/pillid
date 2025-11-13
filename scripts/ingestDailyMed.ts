import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { Agent } from 'undici';
import dns from 'node:dns';

const BASE_URL = 'https://api.fda.gov/drug/label.json';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY env vars.');
}

const dispatcher = new Agent({
  connect: {
    // Force IPv4 resolution; some Windows environments struggle with IPv6-only lookups.
    family: 4,
    lookup: (hostname, options, callback) =>
      dns.lookup(hostname, { ...options, family: 4 }, callback),
    timeout: 15_000,
  },
});

const customFetch: typeof fetch = (input, init) => {
  const requestInit = init ?? {};
  return fetch(input, {
    ...requestInit,
    dispatcher,
  });
};

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { persistSession: false },
  global: {
    fetch: customFetch,
  },
});

process.on('exit', () => {
  dispatcher.close();
});

type RawDrug = {
  id?: string;
  set_id?: string;
  openfda?: Record<string, string[]>;
  [key: string]: unknown;
};

type DrugRecord = {
  ndc: string | null;
  brand_name: string | null;
  generic_name: string | null;
  labeler_name: string | null;
  route: string | null;
  dosage_form: string | null;
  fda_id: string | null;
  raw: RawDrug;
};

async function fetchDrugs(search: string, limit = 25): Promise<RawDrug[]> {
  const url = `${BASE_URL}?search=openfda.brand_name:${encodeURIComponent(search)}&limit=${limit}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`FDA API error: ${response.status} ${response.statusText}`);
  }

  const json = (await response.json()) as { results?: RawDrug[] };
  return json.results ?? [];
}

function takeFirstValue(values?: string[]) {
  if (!values || values.length === 0) return null;
  return values[0] ?? null;
}

function mapDrug(record: RawDrug): DrugRecord {
  const openfda = record.openfda ?? {};

  return {
    ndc:
      takeFirstValue(openfda.package_ndc) ??
      takeFirstValue(openfda.product_ndc),
    brand_name: takeFirstValue(openfda.brand_name),
    generic_name: takeFirstValue(openfda.generic_name),
    labeler_name: takeFirstValue(openfda.manufacturer_name),
    route: takeFirstValue(openfda.route),
    dosage_form: takeFirstValue(openfda.dosage_form),
    fda_id: record.id ?? record.set_id ?? null,
    raw: record,
  };
}

async function ingest(search: string) {
  console.log(`Fetching DailyMed records for "${search}"…`);
  const drugs = await fetchDrugs(search, 50);
  const mapped = drugs.map(mapDrug);

  if (mapped.length === 0) {
    console.warn('No results returned for this search term.');
    return;
  }

  const chunkSize = 10;
  for (let i = 0; i < mapped.length; i += chunkSize) {
    const chunk = mapped.slice(i, i + chunkSize);
    try {
      const { error } = await supabase
        .from('drug_catalog')
        .upsert(chunk, { onConflict: 'fda_id' });

      if (error) {
        throw Object.assign(new Error(error.message), {
          cause: error,
        });
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : typeof error === 'string'
          ? error
          : 'Supabase upsert failed due to an unknown error.';

      const cause =
        error instanceof Error
          ? (error as Error & { cause?: unknown }).cause
          : undefined;

      const formattedCause =
        cause && typeof cause === 'object'
          ? JSON.stringify(cause, null, 2)
          : cause ?? null;

      console.error('Supabase upsert chunk failed:', {
        message,
        chunkSize: chunk.length,
        chunkIndex: i / chunkSize,
        cause: formattedCause,
      });

      throw new Error(
        `Supabase upsert failed: ${message}${
          formattedCause ? ` (see logs for details)` : ''
        }`
      );
    }
  }

  console.log(`Upserted ${mapped.length} records into drug_catalog.`);
}

const term = process.argv[2] ?? 'ibuprofen';

ingest(term).catch((error) => {
  console.error(error);
  process.exit(1);
});


