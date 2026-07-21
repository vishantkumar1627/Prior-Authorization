/**
 * Medication Database
 * Canonical catalogue of medications with pricing, PA requirements, and formulary status.
 * Used by InsuranceCoverageService when payer-specific overrides are not defined.
 */
module.exports = {
    semaglutide:        { displayName: 'Semaglutide',       listPrice: 1000, defaultRequiresPa: true,  category: 'GLP-1 Agonist' },
    ozempic:            { displayName: 'Ozempic',           listPrice: 900,  defaultRequiresPa: true,  category: 'GLP-1 Agonist' },
    wegovy:             { displayName: 'Wegovy',            listPrice: 1350, defaultRequiresPa: true,  category: 'GLP-1 Agonist' },
    metformin:          { displayName: 'Metformin',         listPrice: 20,   defaultRequiresPa: false, category: 'Biguanide' },
    'insulin glargine': { displayName: 'Insulin Glargine',  listPrice: 300,  defaultRequiresPa: false, category: 'Basal Insulin' },
    trulicity:          { displayName: 'Trulicity',         listPrice: 850,  defaultRequiresPa: true,  category: 'GLP-1 Agonist' },
    mounjaro:           { displayName: 'Mounjaro',          listPrice: 1200, defaultRequiresPa: true,  category: 'GIP/GLP-1 Agonist' },
    atorvastatin:       { displayName: 'Atorvastatin',      listPrice: 30,   defaultRequiresPa: false, category: 'Statin' },
    rosuvastatin:       { displayName: 'Rosuvastatin',      listPrice: 50,   defaultRequiresPa: false, category: 'Statin' },
    lisinopril:         { displayName: 'Lisinopril',        listPrice: 15,   defaultRequiresPa: false, category: 'ACE Inhibitor' },
    losartan:           { displayName: 'Losartan',          listPrice: 25,   defaultRequiresPa: false, category: 'ARB' },
    humira:             { displayName: 'Humira',            listPrice: 6000, defaultRequiresPa: true,  category: 'Biologic' },
};
