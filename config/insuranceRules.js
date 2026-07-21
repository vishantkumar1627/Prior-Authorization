module.exports = {
    "BCBS PPO": {
        plan: {
            planName: "BlueCross PPO Gold",
            memberStatus: "Active",
            deductibleRemaining: 500,
            network: "In-Network"
        },
        medications: {
            semaglutide: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 150,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: true,
                reason: "GLP-1 therapy covered after Prior Authorization"
            },
            ozempic: {
                covered: false,
                requiresPriorAuth: false,
                coveragePercentage: 0,
                copay: null,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: false,
                reason: "Not covered under formulary"
            },
            wegovy: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 200,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: true,
                reason: "Weight-management GLP-1 — PA required"
            },
            metformin: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Tier-1 generic — fully covered"
            },
            "insulin glargine": {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 30,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Covered basal insulin — no PA required"
            },
            trulicity: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 175,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "GLP-1 agonist — PA required"
            },
            mounjaro: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 250,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: true,
                reason: "GIP/GLP-1 dual agonist — PA required"
            },
            atorvastatin: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Tier-1 generic statin — fully covered"
            },
            rosuvastatin: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 15,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Covered statin — no PA required"
            },
            lisinopril: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Tier-1 generic ACE inhibitor — fully covered"
            },
            losartan: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Tier-1 generic ARB — fully covered"
            },
            humira: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 500,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: false,
                reason: "Specialty biologic — PA required"
            }
        },
        procedures: {
            "mri brain": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "mri knee": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "ct chest": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "chest x-ray": {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Standard procedure covered"
            },
            colonoscopy: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            appendectomy: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "cataract surgery": {
                covered: false,
                requiresPriorAuth: false,
                coveragePercentage: 0,
                copay: null,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Not covered under current plan"
            },
            "knee replacement": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "physical therapy": {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Standard procedure covered"
            }
        }
    },
    Aetna: {
        plan: {
            planName: "Aetna Choice POS II",
            memberStatus: "Active",
            deductibleRemaining: 750,
            network: "In-Network"
        },
        medications: {
            semaglutide: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 200,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: true,
                reason: "GLP-1 agonist — PA required"
            },
            ozempic: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 250,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: false,
                reason: "GLP-1 agonist — PA required"
            },
            wegovy: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 220,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: true,
                reason: "Weight-management GLP-1 — PA required"
            },
            metformin: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Preferred generic antidiabetic — fully covered"
            },
            "insulin glargine": {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 40,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Covered basal insulin — no PA required"
            },
            trulicity: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 200,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: false,
                reason: "GLP-1 agonist — PA required"
            },
            mounjaro: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 300,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: false,
                reason: "Newer GIP/GLP-1 agent — PA required"
            },
            atorvastatin: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Tier-1 generic statin"
            },
            rosuvastatin: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 20,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Covered statin"
            },
            lisinopril: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Generic ACE inhibitor — fully covered"
            },
            losartan: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Generic ARB — fully covered"
            },
            humira: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 600,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: false,
                reason: "Specialty biologic — PA required"
            }
        },
        procedures: {
            "mri brain": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "mri knee": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "ct chest": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "chest x-ray": {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Standard procedure covered"
            },
            colonoscopy: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            appendectomy: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "cataract surgery": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "knee replacement": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "physical therapy": {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Standard procedure covered"
            }
        }
    },
    "United Healthcare": {
        plan: {
            planName: "UnitedHealth Choice Plus",
            memberStatus: "Active",
            deductibleRemaining: 300,
            network: "In-Network"
        },
        medications: {
            semaglutide: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 180,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: true,
                reason: "GLP-1 therapy — clinical criteria must be met"
            },
            ozempic: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 220,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: false,
                reason: "GLP-1 agonist — PA required"
            },
            wegovy: {
                covered: false,
                requiresPriorAuth: false,
                coveragePercentage: 0,
                copay: null,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: false,
                reason: "Not covered — weight management exclusion"
            },
            metformin: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "First-line antidiabetic — fully covered"
            },
            "insulin glargine": {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 35,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Covered basal insulin"
            },
            trulicity: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 190,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "GLP-1 agonist — PA required"
            },
            mounjaro: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 270,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: false,
                reason: "GIP/GLP-1 agonist — PA required"
            },
            atorvastatin: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Generic statin — fully covered"
            },
            rosuvastatin: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 18,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Covered statin"
            },
            lisinopril: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Generic ACE inhibitor — fully covered"
            },
            losartan: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Generic ARB — fully covered"
            },
            humira: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 700,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: false,
                reason: "High-cost biologic — PA required"
            }
        },
        procedures: {
            "mri brain": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "mri knee": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "ct chest": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "chest x-ray": {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Standard procedure covered"
            },
            colonoscopy: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            appendectomy: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "cataract surgery": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "knee replacement": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "physical therapy": {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Standard procedure covered"
            }
        }
    },
    Cigna: {
        plan: {
            planName: "Cigna Connect 3000",
            memberStatus: "Active",
            deductibleRemaining: 1000,
            network: "In-Network"
        },
        medications: {
            semaglutide: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 175,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "GLP-1 agonist — PA required"
            },
            ozempic: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 230,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: false,
                reason: "GLP-1 agonist — PA required"
            },
            wegovy: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 215,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Weight-management GLP-1 — PA required"
            },
            metformin: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Generic — fully covered"
            },
            "insulin glargine": {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 38,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Covered basal insulin"
            },
            trulicity: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 185,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "GLP-1 agonist — PA required"
            },
            mounjaro: {
                covered: false,
                requiresPriorAuth: false,
                coveragePercentage: 0,
                copay: null,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: false,
                reason: "Not yet on formulary"
            },
            atorvastatin: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Generic statin — fully covered"
            },
            rosuvastatin: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 20,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Covered statin"
            },
            lisinopril: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Generic ACE inhibitor — fully covered"
            },
            losartan: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Generic ARB — fully covered"
            },
            humira: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 550,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: false,
                reason: "Specialty biologic — PA required"
            }
        },
        procedures: {
            "mri brain": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "mri knee": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "ct chest": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "chest x-ray": {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Standard procedure covered"
            },
            colonoscopy: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            appendectomy: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "cataract surgery": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "knee replacement": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "physical therapy": {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Standard procedure covered"
            }
        }
    },
    Humana: {
        plan: {
            planName: "Humana Gold Plus HMO",
            memberStatus: "Active",
            deductibleRemaining: 250,
            network: "In-Network"
        },
        medications: {
            semaglutide: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 160,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: true,
                reason: "GLP-1 therapy — PA required"
            },
            ozempic: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 240,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "GLP-1 agonist — PA required"
            },
            wegovy: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 195,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Weight-management GLP-1 — PA required"
            },
            metformin: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Preferred first-line agent — fully covered"
            },
            "insulin glargine": {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 25,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Covered basal insulin"
            },
            trulicity: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 170,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "GLP-1 agonist — PA required"
            },
            mounjaro: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 260,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: false,
                reason: "GIP/GLP-1 agonist — PA required"
            },
            atorvastatin: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Generic statin — fully covered"
            },
            rosuvastatin: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 16,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Covered statin"
            },
            lisinopril: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Generic ACE inhibitor — fully covered"
            },
            losartan: {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: 100,
                copay: null,
                coinsurance: null,
                formularyStatus: "Preferred",
                urgentEligible: false,
                reason: "Generic ARB — fully covered"
            },
            humira: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 480,
                coinsurance: null,
                formularyStatus: "Non-Preferred",
                urgentEligible: false,
                reason: "Specialty biologic — PA required"
            }
        },
        procedures: {
            "mri brain": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "mri knee": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "ct chest": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "chest x-ray": {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Standard procedure covered"
            },
            colonoscopy: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            appendectomy: {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "cataract surgery": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "knee replacement": {
                covered: true,
                requiresPriorAuth: true,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Authorization required for procedure"
            },
            "physical therapy": {
                covered: true,
                requiresPriorAuth: false,
                coveragePercentage: null,
                copay: 50,
                coinsurance: null,
                formularyStatus: "Covered",
                urgentEligible: true,
                reason: "Standard procedure covered"
            }
        }
    }
};
