/**
 * Configuration file for Prior Authorization rules.
 * Maps payers and medications/procedures to PA requirements.
 *
 * Payer names must match those used in config/insuranceRules.js.
 * The defaultRule applies when a payer or item is not listed.
 */
module.exports = {
  payers: {
    // ── Legacy entries (preserved) ───────────────────────────────────────────
    'BlueCross PPO': {
      medications: {
        semaglutide: { requires_pa: true,  reason: 'Medication requires authorization.' },
        metformin:   { requires_pa: false, reason: 'Prior Authorization not required.' }
      },
      procedures: {}
    },
    'United Healthcare': {
      medications: {
        semaglutide:        { requires_pa: true,  reason: 'GLP-1 therapy — clinical criteria required.' },
        ozempic:            { requires_pa: true,  reason: 'GLP-1 agonist — PA required.' },
        wegovy:             { requires_pa: false, reason: 'Not covered — no PA initiated.' },
        metformin:          { requires_pa: false, reason: 'First-line antidiabetic — no PA required.' },
        'insulin glargine': { requires_pa: false, reason: 'Covered basal insulin — no PA required.' },
        trulicity:          { requires_pa: true,  reason: 'GLP-1 agonist — PA required.' },
        mounjaro:           { requires_pa: true,  reason: 'GIP/GLP-1 agonist — PA required.' },
        atorvastatin:       { requires_pa: false, reason: 'Generic statin — no PA required.' },
        rosuvastatin:       { requires_pa: false, reason: 'Covered statin — no PA required.' },
        lisinopril:         { requires_pa: false, reason: 'Generic ACE inhibitor — no PA required.' },
        losartan:           { requires_pa: false, reason: 'Generic ARB — no PA required.' },
        humira:             { requires_pa: true,  reason: 'High-cost biologic — PA required.' }
      },
      procedures: {
        'mri brain': { requires_pa: true, reason: 'High-cost imaging requires authorization.' }
      }
    },

    // ── Payers aligned with insuranceRules.js ────────────────────────────────
    'BCBS PPO': {
      medications: {
        semaglutide:        { requires_pa: true,  reason: 'GLP-1 therapy requires Prior Authorization.' },
        ozempic:            { requires_pa: false, reason: 'Not covered — no PA initiated.' },
        wegovy:             { requires_pa: true,  reason: 'Weight-management GLP-1 — PA required.' },
        metformin:          { requires_pa: false, reason: 'Tier-1 generic — no PA required.' },
        'insulin glargine': { requires_pa: false, reason: 'Covered basal insulin — no PA required.' },
        trulicity:          { requires_pa: true,  reason: 'GLP-1 agonist — PA required.' },
        mounjaro:           { requires_pa: true,  reason: 'GIP/GLP-1 dual agonist — PA required.' },
        atorvastatin:       { requires_pa: false, reason: 'Generic statin — no PA required.' },
        rosuvastatin:       { requires_pa: false, reason: 'Covered statin — no PA required.' },
        lisinopril:         { requires_pa: false, reason: 'Generic ACE inhibitor — no PA required.' },
        losartan:           { requires_pa: false, reason: 'Generic ARB — no PA required.' },
        humira:             { requires_pa: true,  reason: 'Specialty biologic — PA required.' }
      },
      procedures: {}
    },
    'Aetna': {
      medications: {
        semaglutide:        { requires_pa: true,  reason: 'GLP-1 agonist — PA required.' },
        ozempic:            { requires_pa: true,  reason: 'GLP-1 agonist — PA required.' },
        wegovy:             { requires_pa: true,  reason: 'Weight-management GLP-1 — PA required.' },
        metformin:          { requires_pa: false, reason: 'Preferred generic — no PA required.' },
        'insulin glargine': { requires_pa: false, reason: 'Covered basal insulin — no PA required.' },
        trulicity:          { requires_pa: true,  reason: 'GLP-1 agonist — PA required.' },
        mounjaro:           { requires_pa: true,  reason: 'GIP/GLP-1 agonist — PA required.' },
        atorvastatin:       { requires_pa: false, reason: 'Generic statin — no PA required.' },
        rosuvastatin:       { requires_pa: false, reason: 'Covered statin — no PA required.' },
        lisinopril:         { requires_pa: false, reason: 'Generic ACE inhibitor — no PA required.' },
        losartan:           { requires_pa: false, reason: 'Generic ARB — no PA required.' },
        humira:             { requires_pa: true,  reason: 'Specialty biologic — PA required.' }
      },
      procedures: {}
    },
    'Cigna': {
      medications: {
        semaglutide:        { requires_pa: true,  reason: 'GLP-1 agonist — PA required.' },
        ozempic:            { requires_pa: true,  reason: 'GLP-1 agonist — PA required.' },
        wegovy:             { requires_pa: true,  reason: 'Weight-management GLP-1 — PA required.' },
        metformin:          { requires_pa: false, reason: 'Generic — no PA required.' },
        'insulin glargine': { requires_pa: false, reason: 'Covered basal insulin — no PA required.' },
        trulicity:          { requires_pa: true,  reason: 'GLP-1 agonist — PA required.' },
        mounjaro:           { requires_pa: false, reason: 'Not on formulary — no PA initiated.' },
        atorvastatin:       { requires_pa: false, reason: 'Generic statin — no PA required.' },
        rosuvastatin:       { requires_pa: false, reason: 'Covered statin — no PA required.' },
        lisinopril:         { requires_pa: false, reason: 'Generic ACE inhibitor — no PA required.' },
        losartan:           { requires_pa: false, reason: 'Generic ARB — no PA required.' },
        humira:             { requires_pa: true,  reason: 'Specialty biologic — PA required.' }
      },
      procedures: {}
    },
    'Humana': {
      medications: {
        semaglutide:        { requires_pa: true,  reason: 'GLP-1 therapy — PA required.' },
        ozempic:            { requires_pa: true,  reason: 'GLP-1 agonist — PA required.' },
        wegovy:             { requires_pa: true,  reason: 'Weight-management GLP-1 — PA required.' },
        metformin:          { requires_pa: false, reason: 'First-line agent — no PA required.' },
        'insulin glargine': { requires_pa: false, reason: 'Covered basal insulin — no PA required.' },
        trulicity:          { requires_pa: true,  reason: 'GLP-1 agonist — PA required.' },
        mounjaro:           { requires_pa: true,  reason: 'GIP/GLP-1 agonist — PA required.' },
        atorvastatin:       { requires_pa: false, reason: 'Generic statin — no PA required.' },
        rosuvastatin:       { requires_pa: false, reason: 'Covered statin — no PA required.' },
        lisinopril:         { requires_pa: false, reason: 'Generic ACE inhibitor — no PA required.' },
        losartan:           { requires_pa: false, reason: 'Generic ARB — no PA required.' },
        humira:             { requires_pa: true,  reason: 'Specialty biologic — PA required.' }
      },
      procedures: {}
    }
  },
  defaultRule: { requires_pa: true, reason: 'Prior Authorization required by default.' }
};
