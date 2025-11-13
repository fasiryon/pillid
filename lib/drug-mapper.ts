import type { Pill } from '@/app/nursing-pill-id/page';

// Map Supabase drug_catalog record to Pill type
export function mapDrugToPill(drug: any): Pill {
  // Extract data from raw JSONB if available, otherwise use direct fields
  const raw = drug.raw || {};
  const openfda = raw.openfda || {};
  
  // Get color and shape from raw data or use defaults
  // These might be in the raw.openfda fields or we'll need to add them to the schema
  const color = openfda.color?.[0] || 'Unknown';
  const shape = openfda.shape?.[0] || 'Unknown';
  const imprint = openfda.imprint?.[0] || 'N/A';
  
  // Extract use cases from raw data (indications, purpose, etc.)
  const useCases: string[] = [];
  if (raw.indications_and_usage) {
    if (Array.isArray(raw.indications_and_usage)) {
      useCases.push(...raw.indications_and_usage);
    } else if (typeof raw.indications_and_usage === 'string') {
      useCases.push(raw.indications_and_usage);
    }
  }
  if (raw.purpose && useCases.length === 0) {
    if (Array.isArray(raw.purpose)) {
      useCases.push(...raw.purpose);
    } else if (typeof raw.purpose === 'string') {
      useCases.push(raw.purpose);
    }
  }
  
  // Default use case if none found
  if (useCases.length === 0) {
    useCases.push('See prescribing information');
  }

  // Determine semester focus based on drug class or indication
  // This is a simplified mapping - you might want to enhance this
  const semesterFocus: ('Pre-Nursing' | 'RN')[] = [];
  const genericLower = (drug.generic_name || '').toLowerCase();
  const brandLower = (drug.brand_name || '').toLowerCase();
  
  // Common pre-nursing drugs
  if (genericLower.includes('metformin') || genericLower.includes('lisinopril')) {
    semesterFocus.push('Pre-Nursing');
  }
  
  // Common RN-level drugs
  if (genericLower.includes('warfarin') || genericLower.includes('furosemide')) {
    semesterFocus.push('RN');
  }
  
  // Default to both if we can't determine
  if (semesterFocus.length === 0) {
    semesterFocus.push('Pre-Nursing', 'RN');
  }

  // Try to get image URL from raw data or use a placeholder
  let imageUrl = 'https://via.placeholder.com/200x200?text=Pill';
  if (raw.product_ndc && Array.isArray(raw.product_ndc)) {
    // You could construct an image URL based on NDC if you have a service
    // For now, using placeholder
  }

  return {
    id: drug.id,
    name: drug.brand_name || drug.generic_name || 'Unknown Drug',
    generic: drug.generic_name || 'Unknown',
    imprint: imprint,
    color: color,
    shape: shape,
    useCases: useCases.slice(0, 3), // Limit to 3 use cases
    semesterFocus: semesterFocus as ('Pre-Nursing' | 'RN')[],
    imageUrl: imageUrl,
  };
}

