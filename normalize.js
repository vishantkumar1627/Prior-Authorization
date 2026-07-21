const fs = require('fs');
const path = require('path');

const rulesPath = path.join(__dirname, 'config', 'insuranceRules.js');
let rulesContent = fs.readFileSync(rulesPath, 'utf8');

// We will use a script to modify the rules object, then write it back
const rules = require('./config/insuranceRules.js');
const dbMed = require('./config/medicationDatabase.js');
const dbProc = require('./config/procedureDatabase.js');

function normalize() {
    for (const payer of Object.keys(rules)) {
        for (const category of ['medications', 'procedures']) {
            if (!rules[payer][category]) continue;
            for (const itemName of Object.keys(rules[payer][category])) {
                const rule = rules[payer][category][itemName];
                
                if (!rule.covered) {
                    rule.coveragePercentage = 0;
                    rule.copay = null;
                    rule.coinsurance = null;
                    continue;
                }
                
                if (rule.coveragePercentage === 100) {
                    rule.copay = null;
                    rule.coinsurance = null;
                    continue;
                }
                
                // If coverage is partial, decide whether to use Copay or Coinsurance.
                // Let's look at the existing data. If copay > 0, we can make it a Copay rule.
                // Otherwise a Coinsurance rule.
                if (rule.copay > 0 && rule.copay !== null) {
                    rule.coinsurance = null;
                    rule.coveragePercentage = null; // will be calculated dynamically at runtime
                } else if (rule.coinsurance > 0 && rule.coinsurance !== null) {
                    // It's a Coinsurance rule
                    rule.copay = null;
                    rule.coveragePercentage = 100 - rule.coinsurance;
                } else {
                    // Fallback to coinsurance based on coveragePercentage
                    rule.coinsurance = 100 - rule.coveragePercentage;
                    rule.copay = null;
                }
            }
        }
    }
    
    // Now write the updated rules back to the file
    // To format it nicely, we can use JSON.stringify and regex to match the original format, or just output JS.
    let output = `module.exports = ${JSON.stringify(rules, null, 4)};\n`;
    output = output.replace(/"([^"]+)":/g, '$1:'); // remove quotes around keys
    fs.writeFileSync(rulesPath, output);
}

normalize();
console.log("Rules normalized.");
