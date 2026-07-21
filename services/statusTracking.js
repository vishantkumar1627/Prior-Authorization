const { formatISO } = require('date-fns');

const WORKFLOW_STEPS = [
    'Eligibility Verified',
    'Coverage Check',
    'Prior Authorization Decision',
    'Clinical Justification Generated',
    'Documents Attached',
    'Submitted to Insurance',
    'Pending Review',
    'Approved',
    'Denied'
];

/**
 * Generates the full initial timeline based on a given status and timestamps
 */
const generateInitialTimeline = (status, timestamps = {}) => {
    const now = formatISO(new Date());
    const timeline = [];

    // Draft / Submitted state builder
    const isSubmitted = status === 'Submitted';
    
    WORKFLOW_STEPS.forEach(step => {
        let stepStatus = 'pending';
        let stepTime = null;

        if (step === 'Eligibility Verified' || step === 'Coverage Check' || step === 'Prior Authorization Decision') {
            stepStatus = 'completed';
            stepTime = timestamps.start || now;
        } else if (step === 'Clinical Justification Generated' || step === 'Documents Attached') {
            stepStatus = isSubmitted ? 'completed' : 'pending';
            stepTime = isSubmitted ? (timestamps.justification || now) : null;
        } else if (step === 'Submitted to Insurance') {
            stepStatus = isSubmitted ? 'completed' : 'pending';
            stepTime = isSubmitted ? (timestamps.submitted || now) : null;
        } else {
            // Pending Review, Approved, Denied
            stepStatus = 'pending';
            stepTime = null;
        }

        timeline.push({ state: step, status: stepStatus, time: stepTime });
    });

    return timeline;
};

/**
 * Transitions a given timeline to a new status according to state rules
 */
const transitionTimeline = (timeline, currentStatus, newStatus) => {
    const now = formatISO(new Date());
    const newTimeline = JSON.parse(JSON.stringify(timeline)); // Deep copy

    const findStep = (stateName) => newTimeline.find(t => t.state === stateName);

    if (newStatus === 'Pending Review') {
        const pendingStep = findStep('Pending Review');
        if (pendingStep) {
            pendingStep.status = 'completed';
            pendingStep.time = now;
        }
    } else if (newStatus === 'Approved') {
        const pendingStep = findStep('Pending Review');
        if (pendingStep && pendingStep.status !== 'completed') {
            pendingStep.status = 'completed';
            pendingStep.time = now;
        }
        const appStep = findStep('Approved');
        if (appStep) {
            appStep.status = 'completed';
            appStep.time = now;
        }
        const denStep = findStep('Denied');
        if (denStep) {
            denStep.status = 'not_active';
        }
    } else if (newStatus === 'Denied') {
        const pendingStep = findStep('Pending Review');
        if (pendingStep && pendingStep.status !== 'completed') {
            pendingStep.status = 'completed';
            pendingStep.time = now;
        }
        const denStep = findStep('Denied');
        if (denStep) {
            denStep.status = 'completed';
            denStep.time = now;
        }
        const appStep = findStep('Approved');
        if (appStep) {
            appStep.status = 'not_active';
        }
    }

    return newTimeline;
};

// Keep generateTimeline for backward compatibility if used anywhere else
const generateTimeline = (statuses) => {
    return statuses.map(s => ({
        status: s.status,
        timestamp: s.timestamp || formatISO(new Date())
    }));
};

module.exports = { generateTimeline, generateInitialTimeline, transitionTimeline };
