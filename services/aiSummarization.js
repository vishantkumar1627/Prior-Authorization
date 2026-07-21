const medicationJustifications = {
    'semaglutide': 'Type 2 Diabetes. Previous medication failure. HbA1c elevated. Weight management considered. Patient meets criteria for GLP-1 indication.',
    'ozempic': 'Type 2 Diabetes. Previous medication failure. HbA1c elevated. Patient meets criteria for GLP-1 indication.',
    'wegovy': 'Obesity management. BMI criteria met. Previous failure with standard weight management. GLP-1 indication.',
    'trulicity': 'Type 2 Diabetes. Inadequate glycemic control on current regimen. GLP-1 indication.',
    'mounjaro': 'Type 2 Diabetes. Dual GIP/GLP-1 indication. HbA1c requires further control.',
    'humira': 'Autoimmune condition (e.g., Rheumatoid Arthritis). Failed step therapy with first-line DMARDs.',
    'default': 'Patient requires intervention based on diagnosis codes. Clinical history supports request.'
};

const procedureJustifications = {
    'mri brain': 'Persistent neurological symptoms. Evaluation for stroke or tumor.',
    'mri knee': 'Persistent knee pain. Ligament injury evaluation.',
    'ct chest': 'Persistent chest pain. Abnormal chest X-ray. Pulmonary evaluation.',
    'chest x-ray': 'Routine chest imaging.',
    'colonoscopy': 'Colorectal cancer screening.',
    'appendectomy': 'Acute appendicitis.',
    'cataract surgery': 'Vision impairment.',
    'knee replacement': 'Advanced osteoarthritis.',
    'physical therapy': 'Post-operative rehabilitation.',
    'default': 'Clinical history supports procedure request based on diagnosis codes.'
};

/**
 * AI Summarization Service
 * Mocks the dynamic generation of clinical justification using patient and clinical data.
 */
const generateClinicalJustification = async (patient, clinicalData, itemName = '', itemType = 'medication') => {
    const { age, gender, diagnosis, hba1c, medications, symptoms } = clinicalData;
    const itemKey = itemName.toLowerCase();
    let justificationText = '';

    if (itemType === 'procedure') {
        justificationText = procedureJustifications[itemKey] || procedureJustifications['default'];
    } else {
        justificationText = medicationJustifications[itemKey] || medicationJustifications['default'];
    }
    
    // Add generic patient context to make it feel personalized
    return `${age}-year-old ${gender}. Diagnosis: ${diagnosis.join(', ')}. ${justificationText}`;
};

module.exports = { generateClinicalJustification };
