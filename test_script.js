
        // State
        let requestHistory = [];
        let activeRequest = null;
        let backendOnline = true;
        let medicationDB = {};
        let procedureDB = {};
        let selectedFiles = [];

        // File Upload Logic
        function handleFileDrop(e) {
            const files = e.dataTransfer.files;
            processFiles(files);
        }

        function handleFileSelect(e) {
            const files = e.target.files;
            processFiles(files);
            e.target.value = ''; // Reset input
        }

        function processFiles(files) {
            const errEl = document.getElementById('file-error-msg');
            errEl.textContent = '';
            const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
            const maxSize = 10 * 1024 * 1024; // 10MB

            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                if (!allowedTypes.includes(file.type)) {
                    errEl.textContent = `Unsupported file type: ${file.name}. Only PDF, PNG, and JPG allowed.`;
                    continue;
                }
                if (file.size > maxSize) {
                    errEl.textContent = `File exceeds size limit (10MB): ${file.name}`;
                    continue;
                }
                
                // Avoid duplicates by name
                if (!selectedFiles.find(f => f.file.name === file.name)) {
                    const fileObj = {
                        file: file,
                        status: 'uploading',
                        progress: 0,
                        metadata: null,
                        error: null
                    };
                    selectedFiles.push(fileObj);
                    uploadFileObj(fileObj);
                }
            }
            renderFiles();
        }

        function uploadFileObj(fileObj) {
            const formData = new FormData();
            formData.append('file', fileObj.file);

            const xhr = new XMLHttpRequest();
            xhr.open('POST', '/v1/prior-auth/upload', true);

            xhr.upload.onprogress = function(e) {
                if (e.lengthComputable) {
                    fileObj.progress = Math.round((e.loaded / e.total) * 100);
                    renderFiles();
                }
            };

            xhr.onload = function() {
                if (xhr.status === 200 || xhr.status === 201) {
                    const res = JSON.parse(xhr.responseText);
                    fileObj.status = 'uploaded';
                    fileObj.metadata = (res.attachments && res.attachments.length > 0) ? res.attachments[0] : res.attachment;
                } else {
                    fileObj.status = 'error';
                    try {
                        const res = JSON.parse(xhr.responseText);
                        fileObj.error = res.error || 'Upload failed';
                    } catch(e) {
                        fileObj.error = 'Upload failed';
                    }
                }
                renderFiles();
            };

            xhr.onerror = function() {
                fileObj.status = 'error';
                fileObj.error = 'Network error';
                renderFiles();
            };

            xhr.send(formData);
        }

        async function removeFile(index) {
            const fileObj = selectedFiles[index];
            if (fileObj.status === 'uploaded' && fileObj.metadata) {
                try {
                    await fetch('/uploads/' + fileObj.metadata.storedFilename, { method: 'DELETE' });
                } catch(e) {
                    console.error('Failed to delete file from server', e);
                }
            }
            selectedFiles.splice(index, 1);
            renderFiles();
        }

        function formatBytes(bytes, decimals = 1) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const dm = decimals < 0 ? 0 : decimals;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
        }

        function renderFiles() {
            const container = document.getElementById('file-list-container');
            container.innerHTML = '';
            selectedFiles.forEach((fileObj, index) => {
                const el = document.createElement('div');
                el.className = 'uploaded-file-row';
                el.style.display = 'flex';
                el.style.flexDirection = 'column';
                el.style.alignItems = 'stretch';
                el.style.gap = '0.5rem';
                
                let contentHTML = '<div style="display:flex; justify-content:space-between; align-items:center;">';
                
                if (fileObj.status === 'uploading') {
                    contentHTML += `
                        <div style="display:flex; align-items:center; gap:0.5rem; flex:1;">
                            <span style="color:var(--info);">⏳</span>
                            <span class="filename">${fileObj.file.name}</span>
                            <span style="color:var(--text-muted); font-size:0.75rem;">${formatBytes(fileObj.file.size)}</span>
                        </div>
                        <span style="color:var(--text-muted); font-size:0.8rem;">${fileObj.progress}%</span>
                    `;
                } else if (fileObj.status === 'uploaded') {
                    contentHTML += `
                        <div style="display:flex; align-items:center; gap:0.5rem; flex:1;">
                            <span style="color:var(--success);">✓</span>
                            <span class="filename">${fileObj.file.name}</span>
                            <span style="color:var(--text-muted); font-size:0.75rem;">${formatBytes(fileObj.file.size)}</span>
                            <span style="color:var(--success); font-size:0.75rem;">Uploaded Successfully</span>
                        </div>
                        <div style="display:flex; gap:0.75rem; align-items:center;">
                            <a href="/uploads/${fileObj.metadata.storedFilename}" target="_blank" style="color:var(--primary); text-decoration:none; font-size:0.8rem; font-weight:500;">Preview</a>
                            <button type="button" onclick="removeFile(${index})" style="font-size:0.8rem;">Remove</button>
                        </div>
                    `;
                } else if (fileObj.status === 'error') {
                    contentHTML += `
                        <div style="display:flex; align-items:center; gap:0.5rem; flex:1;">
                            <span style="color:var(--danger);">✗</span>
                            <span class="filename" style="text-decoration:line-through;">${fileObj.file.name}</span>
                            <span style="color:var(--danger); font-size:0.75rem;">${fileObj.error}</span>
                        </div>
                        <button type="button" onclick="removeFile(${index})" style="font-size:0.8rem;">Remove</button>
                    `;
                }
                contentHTML += '</div>';

                if (fileObj.status === 'uploading') {
                    contentHTML += `
                        <div style="width:100%; background:var(--border); height:4px; border-radius:2px; overflow:hidden;">
                            <div style="width:${fileObj.progress}%; background:var(--primary); height:100%; transition:width 0.2s;"></div>
                        </div>
                    `;
                }

                el.innerHTML = contentHTML;
                container.appendChild(el);
            });
        }

        // Fetch medications and procedures
        async function fetchDatabases() {
            try {
                const resMed = await fetch('/v1/prior-auth/medications');
                if (resMed.ok) medicationDB = await resMed.json();

                const resProc = await fetch('/v1/prior-auth/procedures');
                if (resProc.ok) procedureDB = await resProc.json();

                updateItemOptions();
            } catch (e) {
                console.error("Failed to fetch databases");
            }
        }
        fetchDatabases();

        let rowCount = 1;

        function addItemRow() {
            rowCount++;
            const container = document.getElementById('items-container');
            const newRow = document.querySelector('.item-row').cloneNode(true);
            
            newRow.querySelector('.item-number-title').textContent = `Item ${rowCount}`;
            newRow.querySelector('.remove-item-btn').style.display = 'block';
            
            const datalistId = `items_list_${rowCount}`;
            const nameInput = newRow.querySelector('.item-name-input');
            const datalist = newRow.querySelector('.items-datalist');
            
            nameInput.setAttribute('list', datalistId);
            datalist.id = datalistId;
            
            newRow.querySelector('.item-type-select').value = 'medication';
            nameInput.value = '';
            newRow.querySelector('.item-cost-input').value = '';
            newRow.querySelector('.item-cost-label').textContent = 'Medication Cost ($) *';
            
            // clear error styling
            newRow.querySelectorAll('.has-error').forEach(el => el.classList.remove('has-error'));
            newRow.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
            
            container.appendChild(newRow);
            
            // populate options for the new row
            updateItemOptionsForRow(newRow.querySelector('.item-type-select'));
        }

        function removeItemRow(btn) {
            const container = document.getElementById('items-container');
            if (container.children.length > 1) {
                btn.closest('.item-row').remove();
                // update numbers
                Array.from(container.children).forEach((row, idx) => {
                    row.querySelector('.item-number-title').textContent = `Item ${idx + 1}`;
                });
            }
        }

        function updateItemOptionsForRow(selectEl) {
            const itemType = selectEl.value;
            const row = selectEl.closest('.item-row');
            const datalist = row.querySelector('.items-datalist');
            datalist.innerHTML = '';

            const targetDB = itemType === 'procedure' ? procedureDB : medicationDB;
            Object.keys(targetDB).forEach(key => {
                const option = document.createElement('option');
                option.value = targetDB[key].displayName;
                datalist.appendChild(option);
            });
        }

        function handleItemTypeChange(selectEl) {
            const row = selectEl.closest('.item-row');
            row.querySelector('.item-name-input').value = '';
            row.querySelector('.item-cost-input').value = '';
            row.querySelector('.item-cost-label').textContent = selectEl.value === 'procedure' ? 'Procedure Cost ($) *' : 'Medication Cost ($) *';
            updateItemOptionsForRow(selectEl);
            clearErrors();
        }

        function handleItemNameInput(inputEl) {
            const val = inputEl.value.trim().toLowerCase();
            const row = inputEl.closest('.item-row');
            const itemType = row.querySelector('.item-type-select').value;
            const targetDB = itemType === 'procedure' ? procedureDB : medicationDB;

            const itemKey = Object.keys(targetDB).find(k => k.toLowerCase() === val || targetDB[k].displayName.toLowerCase() === val);
            if (itemKey) {
                row.querySelector('.item-cost-input').value = targetDB[itemKey].listPrice;
                clearErrors();
            } else {
                row.querySelector('.item-cost-input').value = '';
            }
        }

        // Initialize all rows' options
        function updateItemOptions() {
            document.querySelectorAll('.item-type-select').forEach(el => updateItemOptionsForRow(el));
        }

        // Heartbeat
        setInterval(async () => {
            try {
                const res = await fetch('/v1/prior-auth/requests', { method: 'OPTIONS' });
                if (!backendOnline) {
                    backendOnline = true;
                    updateHealthUI();
                    showToast('Backend connection restored', 'success');
                }
            } catch (e) {
                if (backendOnline) {
                    backendOnline = false;
                    updateHealthUI();
                    showToast('Backend offline. Check server logs.', 'error');
                }
            }
        }, 5000);

        function updateHealthUI() {
            const el = document.getElementById('backend-status');
            if (backendOnline) {
                el.innerHTML = '<div class="status-dot"></div> Backend Online';
                el.style.color = 'white';
            } else {
                el.innerHTML = '<div class="status-dot offline"></div> Backend Offline';
                el.style.color = '#fca5a5';
            }
        }

        // Logging & Toasts
        function showToast(message, type = 'info') {
            const container = document.getElementById('toast-container');
            const toast = document.createElement('div');
            toast.className = `toast ${type}`;
            toast.textContent = message;
            container.appendChild(toast);
            setTimeout(() => { toast.remove(); }, 4000);
        }

        function addLog(msg, type = 'info') {
            const panel = document.getElementById('dev-logs');
            const entry = document.createElement('div');
            entry.className = `log-entry log-${type}`;
            entry.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
            panel.appendChild(entry);
            panel.scrollTop = panel.scrollHeight;
        }

        // JSON Formatting
        function syntaxHighlight(json) {
            if (typeof json != 'string') json = JSON.stringify(json, undefined, 2);
            json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match) {
                let cls = 'number';
                if (/^"/.test(match)) {
                    if (/:$/.test(match)) cls = 'key';
                    else cls = 'string';
                } else if (/true|false/.test(match)) cls = 'boolean';
                else if (/null/.test(match)) cls = 'null';
                return '<span class="' + cls + '">' + match + '</span>';
            });
        }

        function loadDemoData() {
            document.getElementById('patient_id').value = 'pt_00417';
            document.getElementById('encounter_id').value = 'enc_8842';
            document.getElementById('member_id').value = 'XZ8841203';
            document.getElementById('payer').value = 'BCBS PPO';

            const firstRow = document.querySelector('.item-row');
            firstRow.querySelector('.item-type-select').value = 'medication';
            firstRow.querySelector('.item-name-input').value = 'Semaglutide';
            firstRow.querySelector('.item-name-input').dispatchEvent(new Event('input'));

            document.getElementById('diagnosis').value = 'E11.9';
            selectedFiles = [
                { file: new File(["mock content"], "HbA1c_report_2024.pdf", { type: "application/pdf" }), status: 'uploaded', metadata: { storedFilename: 'mock_hba1c.pdf', filename: 'HbA1c_report_2024.pdf', mimeType: 'application/pdf', size: 1200000 } },
                { file: new File(["mock note content"], "physician_note.pdf", { type: "application/pdf" }), status: 'uploaded', metadata: { storedFilename: 'mock_physician.pdf', filename: 'physician_note.pdf', mimeType: 'application/pdf', size: 850000 } }
            ];
            renderFiles();
            document.getElementById('is_urgent').checked = false;
            clearErrors();
            addLog('Loaded demo data (BCBS PPO / Semaglutide / $1000)', 'info');
        }

        function clearForm() {
            document.getElementById('paForm').reset();
            selectedFiles = [];
            renderFiles();
            
            // Remove all item rows except the first one
            const container = document.getElementById('items-container');
            while (container.children.length > 1) {
                container.lastElementChild.remove();
            }
            rowCount = 1;
            const firstRow = container.firstElementChild;
            firstRow.querySelector('.item-number-title').textContent = 'Item 1';
            firstRow.querySelector('.item-type-select').value = 'medication';
            firstRow.querySelector('.item-name-input').value = '';
            firstRow.querySelector('.item-cost-input').value = '';
            
            clearErrors();
            document.getElementById('empty-state').classList.remove('hidden');
            document.getElementById('active-request-view').classList.add('hidden');
            document.getElementById('json-viewer').innerHTML = '// Response will appear here';
            activeRequest = null;
        }

        function clearErrors() {
            document.querySelectorAll('.form-group').forEach(el => el.classList.remove('has-error'));
            document.querySelectorAll('input').forEach(el => el.classList.remove('error'));
        }

        function showError(fieldId, msg) {
            const grp = document.getElementById(`group-${fieldId}`);
            if (grp) {
                grp.classList.add('has-error');
                const fld = document.getElementById(fieldId);
                if (fld) fld.classList.add('error');
                if (msg) grp.querySelector('.error-msg').textContent = msg;
            }
        }

        function showRowError(row, inputClass, msg) {
            const input = row.querySelector(`.${inputClass}`);
            if (input) {
                input.classList.add('error');
                const grp = input.closest('.form-group');
                if (grp) {
                    grp.classList.add('has-error');
                    if (msg) grp.querySelector('.error-msg').textContent = msg;
                }
            }
        }

        // Submission logic
        document.getElementById('paForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!backendOnline) {
                showToast('Cannot submit. Backend is offline.', 'error');
                return;
            }

            clearErrors();
            let isValid = true;
            const required = ['patient_id', 'encounter_id', 'member_id', 'payer', 'diagnosis'];
            const payload = {};

            required.forEach(f => {
                const val = document.getElementById(f).value.trim();
                if (!val) {
                    showError(f, 'Required.');
                    isValid = false;
                } else { payload[f] = val; }
            });

            payload.items = [];
            document.querySelectorAll('.item-row').forEach(row => {
                const type = row.querySelector('.item-type-select').value;
                const name = row.querySelector('.item-name-input').value.trim();
                const cost = parseFloat(row.querySelector('.item-cost-input').value);

                if (!name) {
                    showRowError(row, 'item-name-input', 'Required.');
                    isValid = false;
                }
                if (!cost || cost <= 0) {
                    showRowError(row, 'item-cost-input', 'Must be a positive number.');
                    isValid = false;
                }

                if (name && cost > 0) {
                    payload.items.push({ type, name, cost });
                }
            });

            if (payload.items.length === 0) {
                isValid = false;
            }
            
            if (!isValid) {
                showToast('Form validation failed', 'error');
                addLog('Validation failed prior to request.', 'log-warn');
                return;
            }

            payload.diagnosis = payload.diagnosis.split(',').map(s => s.trim()).filter(Boolean);
            payload.is_urgent = document.getElementById('is_urgent').checked;

            const formData = new FormData();
            Object.keys(payload).forEach(key => {
                if (typeof payload[key] === 'object') {
                    formData.append(key, JSON.stringify(payload[key]));
                } else {
                    formData.append(key, payload[key]);
                }
            });

            const attachmentsArr = selectedFiles.filter(f => f.status === 'uploaded').map(f => f.metadata);
            if (attachmentsArr.length > 0) {
                formData.append('attachments', JSON.stringify(attachmentsArr));
            }

            const btn = document.getElementById('submitBtn');
            const spinner = document.getElementById('spinner');
            btn.disabled = true; spinner.style.display = 'inline-block';

            addLog(`Initiating POST /v1/prior-auth/requests`, 'info');
            const startTime = Date.now();

            try {
                const res = await fetch('/v1/prior-auth/requests', {
                    method: 'POST',
                    body: formData
                });

                const data = await res.json();
                const elapsed = Date.now() - startTime;

                if (!res.ok && data.status !== 'validation_failed') {
                    addLog(`Request failed [${res.status}] in ${elapsed}ms`, 'log-err');
                    showToast(`Error ${res.status}: ${data.error || 'Submission failed'}`, 'error');
                    document.getElementById('json-viewer').innerHTML = syntaxHighlight(data);
                    return;
                }

                if (data.status === 'validation_failed') {
                    addLog(`Validation failed. Request terminated.`, 'log-warn');
                    showToast('Validation failed', 'warning');
                } else {
                    addLog(`Request completed in ${elapsed}ms`, 'log-success');
                    showToast('Submission successful!', 'success');
                }

                // Save to history & render
                // Flatten for UI compatibility — support new { insurance_validation, prior_authorization } shape
                activeRequest = data;
                
                const primaryItem = (data.items && data.items.length > 0) ? data.items[0] : data;
                const pa = primaryItem.prior_authorization;
                const ins = primaryItem.insurance_validation || {};

                // Merge PA fields to top-level for backwards-compat UI rendering
                if (pa) {
                    activeRequest.auth_request_id = pa.auth_request_id;
                    activeRequest.status = primaryItem.status || pa.status || 'Submitted';
                    activeRequest.clinical_justification = pa.clinical_justification;
                    activeRequest.attachments = pa.attachments;
                    activeRequest.timeline = pa.timeline;
                    activeRequest.tracking = pa.tracking;
                    activeRequest.cms_timeliness = pa.cms_timeliness;
                    activeRequest.nudges = pa.nudges;
                    activeRequest.validation_errors = pa.validation_errors;
                    activeRequest.ai_insights = pa.ai_insights;
                } else if (data.status !== 'validation_failed') {
                    activeRequest.auth_request_id = 'NO-PA-REQ';
                    activeRequest.status = primaryItem.status || 'Processed';
                    activeRequest.clinical_justification = primaryItem.message || ins.reason || ins.message || '';
                    activeRequest.attachments = [];
                    activeRequest.timeline = [];
                    activeRequest.tracking = null;
                    activeRequest.cms_timeliness = null;
                    activeRequest.nudges = [];
                    activeRequest.validation_errors = primaryItem.validation_errors || [];
                }

                // Use the backend-generated timeline if available
                const nowTime = new Date().toISOString();
                if (activeRequest.status !== 'validation_failed' && pa) {
                    activeRequest.full_timeline = pa.timeline || [];
                } else if (!pa) {
                    activeRequest.full_timeline = [
                        { state: 'Eligibility Verified', time: nowTime, status: 'completed' },
                        { state: 'Coverage Check', time: nowTime, status: 'completed' },
                        { state: 'Prior Authorization Required?', time: nowTime, status: 'completed' },
                        { state: 'Decision', time: nowTime, status: 'completed' }
                    ];
                } else {
                    activeRequest.full_timeline = [];
                }

                requestHistory.unshift(activeRequest);
                updateMetrics();
                renderActiveRequest();
                renderHistory();

            } catch (err) {
                addLog(`Network exception: ${err.message}`, 'log-err');
                showToast('Network error during submission', 'error');
            } finally {
                btn.disabled = false; spinner.style.display = 'none';
            }
        });

        // Rendering the active request detailed view
        function renderActiveRequest() {
            if (!activeRequest) return;
            document.getElementById('empty-state').classList.add('hidden');
            document.getElementById('active-request-view').classList.remove('hidden');

            document.getElementById('json-viewer').innerHTML = syntaxHighlight(activeRequest);

            // Header
            const topCoverage = (activeRequest.items && activeRequest.items.length > 0) 
                ? activeRequest.items[0].insurance_validation?.covered 
                : activeRequest.insurance_validation?.covered;
            
            const headerText = topCoverage ? 'COVERED' : 'NOT-COVERED';
            const headerColor = topCoverage ? 'var(--success)' : 'var(--danger)';
            
            document.getElementById('det-auth-id').textContent = headerText;
            document.getElementById('det-auth-id').style.color = headerColor;
            document.getElementById('det-due').textContent = activeRequest.cms_timeliness ? activeRequest.cms_timeliness.decision_due : 'N/A';

            // Populate Summary & Items
            const itemsToRender = activeRequest.items || [activeRequest];
            const summary = activeRequest.summary || null;

            if (summary) {
                document.getElementById('summary-card').classList.remove('hidden');
                document.getElementById('sum-total-items').textContent = summary.total_items;
                document.getElementById('sum-pa-required').textContent = summary.pa_required;
                document.getElementById('sum-total-cost').textContent = '$' + summary.total_cost.toFixed(2);
                document.getElementById('sum-insurance-pays').textContent = '$' + summary.total_insurance_pays.toFixed(2);
                document.getElementById('sum-patient-pays').textContent = '$' + summary.total_patient_pays.toFixed(2);
            } else {
                document.getElementById('summary-card').classList.add('hidden');
            }

            // Determine overall status for badge (use first item if no top-level)
            let topStatus = activeRequest.status;
            if (!topStatus && activeRequest.items) {
                topStatus = activeRequest.items.every(i => i.status === 'Approved') ? 'Approved' : 'Pending Review';
            }
            if (!topStatus) topStatus = 'Processed';
            
            let topBadgeClass = 'badge-submitted';
            if (topStatus.includes('Pending')) topBadgeClass = 'badge-pending';
            if (topStatus.includes('Approv')) topBadgeClass = 'badge-approved';
            if (topStatus.includes('Deni')) topBadgeClass = 'badge-denied';
            if (topStatus.includes('Info')) topBadgeClass = 'badge-info-req';
            document.getElementById('det-status-badge').innerHTML = `<span class="badge ${topBadgeClass}" style="font-size:1rem; padding:0.5rem 1rem;">${topStatus}</span>`;

            const alertCont = document.getElementById('alerts-container');
            alertCont.innerHTML = ''; // We could still show top-level errors if any, but item-level handles most

            const itemsContainer = document.getElementById('active-items-container');
            itemsContainer.innerHTML = '';
            
            itemsToRender.forEach((itemObj, index) => {
                const ins = itemObj.insurance_validation || {};
                const pa = itemObj.prior_authorization;
                const status = itemObj.status || 'Processed';
                
                let badgeClass = 'badge-submitted';
                if (status.includes('Pending')) badgeClass = 'badge-pending';
                if (status.includes('Approv')) badgeClass = 'badge-approved';
                if (status.includes('Deni') || status === 'validation_failed') badgeClass = 'badge-denied';
                if (status.includes('Info')) badgeClass = 'badge-info-req';

                let copayHTML = '';
                if (ins.copay !== null && ins.copay !== undefined) {
                    copayHTML = `<div><div style="color:var(--text-muted); font-size:0.75rem;">Copay</div><div style="font-weight:600;">$${ins.copay.toFixed(2)}</div></div>`;
                } else if (ins.coinsurance !== null && ins.coinsurance !== undefined) {
                    copayHTML = `<div><div style="color:var(--text-muted); font-size:0.75rem;">Coinsurance</div><div style="font-weight:600;">${ins.coinsurance}%</div></div>`;
                } else {
                    copayHTML = `<div><div style="color:var(--text-muted); font-size:0.75rem;">Copay</div><div style="font-weight:600;">N/A</div></div><div><div style="color:var(--text-muted); font-size:0.75rem;">Coinsurance</div><div style="font-weight:600;">N/A</div></div>`;
                }

                const deductibleHTML = (ins.coverage_percentage === 0) ? 'Not Applicable' : ((ins.deductible_remaining !== undefined && ins.deductible_remaining !== null) ? '$' + ins.deductible_remaining.toFixed(2) : 'N/A');

                const itemName = ins.medication || (itemObj.item && itemObj.item.name) || (itemObj.medication && itemObj.medication.name) || 'Unknown Item';

                let itemHTML = `
                <div class="card" style="margin-bottom:1.5rem; border:2px solid var(--border);">
                    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border); padding-bottom:0.5rem; margin-bottom:1rem;">
                        <div>
                            <h3 style="font-size:1.1rem; font-weight:600; margin:0;">Item ${index + 1}: ${itemName}</h3>
                            <h2 style="font-size:1.3rem; margin-top:0.25rem; margin-bottom:0; font-weight:bold; color:${ins.covered ? 'var(--success)' : 'var(--danger)'};">${ins.covered ? 'COVERED' : 'NOT-COVERED'}</h2>
                        </div>
                        <span class="badge ${badgeClass}">${status}</span>
                    </div>
                    
                    <div style="display:${ins.covered !== undefined ? 'block' : 'none'};">
                        <h4 style="font-size:0.9rem; margin-bottom:0.5rem; color:var(--primary);">Insurance Eligibility</h4>
                        <div class="grid-2" style="font-size:0.85rem; line-height:1.6; margin-bottom:1rem;">
                            <div><div style="color:var(--text-muted); font-size:0.75rem;">Coverage Status</div><div style="font-weight:600; color:${ins.covered ? 'var(--success)' : 'var(--danger)'};">${ins.covered ? 'Covered' : 'Not Covered'}</div></div>
                            <div><div style="color:var(--text-muted); font-size:0.75rem;">Formulary Status</div><div style="font-weight:600;">${ins.formulary_status || '-'}</div></div>
                            <div><div style="color:var(--text-muted); font-size:0.75rem;">Prior Authorization</div><div style="font-weight:600; color:${ins.requires_prior_auth ? 'var(--warning)' : 'var(--text-main)'};">${ins.requires_prior_auth ? 'Required' : 'Not Required'}</div></div>
                            <div><div style="color:var(--text-muted); font-size:0.75rem;">Coverage Percentage</div><div style="font-weight:600;">${ins.coverage_percentage !== undefined ? ins.coverage_percentage + '%' : '-'}</div></div>
                            <div><div style="color:var(--text-muted); font-size:0.75rem;">Insurance Pays</div><div style="font-weight:600;">${ins.insurance_payment !== undefined ? '$' + ins.insurance_payment.toFixed(2) : '-'}</div></div>
                            <div><div style="color:var(--text-muted); font-size:0.75rem;">Patient Pays</div><div style="font-weight:600;">${ins.patient_payment !== undefined ? '$' + ins.patient_payment.toFixed(2) : '-'}</div></div>
                            ${copayHTML}
                            <div><div style="color:var(--text-muted); font-size:0.75rem;">Deductible Remaining</div><div style="font-weight:600;">${deductibleHTML}</div></div>
                        </div>
                        <div style="background:#f0f9ff; padding:0.75rem; border-radius:6px; margin-bottom:1rem; border:1px solid #bae6fd;">
                            <p style="color:#0c4a6e; font-size:0.85rem;"><strong>Decision Explanation:</strong> ${ins.decision_explanation || '-'}</p>
                        </div>
                    </div>
                `;

                if (itemObj.status === 'validation_failed') {
                     itemHTML += `<div style="background:#fef2f2; border:1px solid #fca5a5; padding:1rem; border-radius:6px;">
                        <h4 style="color:#991b1b; font-size:0.9rem; margin-bottom:0.5rem;">Validation Failed</h4>
                        <ul style="color:#b91c1c; font-size:0.8rem; padding-left:1.5rem;">
                            ${(itemObj.validation_errors || []).map(e => `<li>${e}</li>`).join('')}
                        </ul>
                     </div>`;
                } else if (pa) {
                     itemHTML += `
                     <div class="grid-2">
                        <div style="background:#f9fafb; padding:1rem; border-radius:6px; border:1px solid var(--border);">
                            <h4 style="font-size:0.9rem; margin-bottom:0.5rem;">Clinical Justification</h4>
                            <p style="font-size:0.85rem; line-height:1.5;">${pa.clinical_justification || itemObj.message || '-'}</p>
                        </div>
                        <div style="background:#f9fafb; padding:1rem; border-radius:6px; border:1px solid var(--border);">
                            <h4 style="font-size:0.9rem; margin-bottom:0.5rem;">Authorization Workflow</h4>
                            <div class="workflow-timeline">
                                ${(pa.timeline || itemObj.full_timeline || []).map(step => {
                                    let divClass = 'workflow-step';
                                    if (step.status === 'completed') divClass += ' completed';
                                    if (step.status === 'active') divClass += ' active';
                                    if (step.state === 'Denied' && step.status === 'completed') divClass += ' denied';
                                    const timeStr = step.time ? new Date(step.time).toLocaleTimeString() : '--:--';
                                    return `<div class="${divClass}">
                                        <div class="workflow-icon">${step.status === 'completed' ? '✓' : '•'}</div>
                                        <div class="workflow-content"><strong>${step.state}</strong><span class="workflow-time">${timeStr}</span></div>
                                    </div>`;
                                }).join('')}
                            </div>
                        </div>
                     </div>`;
                } else if (itemObj.message) {
                     itemHTML += `<div style="background:#f9fafb; padding:1rem; border-radius:6px; border:1px solid var(--border);">
                        <p style="font-size:0.85rem;">${itemObj.message}</p>
                     </div>`;
                }

                itemHTML += `</div>`;
                itemsContainer.innerHTML += itemHTML;
            });

            // Attachments
            const attachmentsArr = (activeRequest.items && activeRequest.items[0]?.prior_authorization?.attachments) || activeRequest.attachments || [];
            const attContainer = document.getElementById('det-attachments');
            if (attachmentsArr && attachmentsArr.length > 0) {
                attContainer.innerHTML = attachmentsArr.map(a => {
                    const isObj = typeof a === 'object';
                    const filename = isObj ? a.filename : a;
                    const storedFilename = isObj ? a.storedFilename : null;
                    const sizeStr = isObj && a.size ? `<span style="color:var(--text-muted); font-size:0.75rem; margin-right:0.5rem;">${formatBytes(a.size)}</span>` : '';
                    
                    const clickAction = storedFilename ? `window.open('/uploads/${storedFilename}', '_blank')` : `alert('Mock preview for ${filename}')`;
                    
                    return `
                    <div class="attachment-card" onclick="${clickAction}" title="Click to preview">
                        <span class="pdf-icon">${filename.toLowerCase().endsWith('.pdf') ? '📄' : '🖼️'}</span>
                        <span class="attachment-name">${filename}</span>
                        ${sizeStr}
                        <span style="color:var(--success); font-size:1.2rem;">✓</span>
                    </div>`;
                }).join('');
            } else {
                attContainer.innerHTML = `<span style="color:var(--text-muted); font-style:italic;">No documents attached.</span>`;
            }
        }

        function renderWorkflow() {
            const cont = document.getElementById('workflow-ui');
            cont.innerHTML = '';
            if (!activeRequest.full_timeline) return;

            activeRequest.full_timeline.forEach(step => {
                let divClass = 'workflow-step';
                if (step.status === 'completed') divClass += ' completed';
                if (step.status === 'active') divClass += ' active';
                if (step.state === 'Denied' && step.status === 'completed') divClass += ' denied';

                const timeStr = step.time ? new Date(step.time).toLocaleTimeString() : '--:--';

                cont.innerHTML += `
                <div class="${divClass}">
                    <div class="workflow-icon">${step.status === 'completed' ? '✓' : '•'}</div>
                    <div class="workflow-content">
                        <strong>${step.state}</strong>
                        <span class="workflow-time">${timeStr}</span>
                    </div>
                </div>
            `;
            });
        }

        // Simulation Controls
        async function simStatus(newStatus) {
            if (!activeRequest) return;
            const now = new Date().toISOString();

            try {
                const res = await fetch('/v1/prior-auth/simulate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        current_status: activeRequest.status,
                        new_status: newStatus,
                        timeline: activeRequest.full_timeline
                    })
                });

                const data = await res.json();
                
                if (!res.ok) {
                    showToast(data.error || 'Failed to simulate status', 'error');
                    return;
                }

                activeRequest.status = data.status;
                activeRequest.full_timeline = data.timeline;
                
                // Update items workflow status independently without touching coverage
                if (activeRequest.items) {
                    activeRequest.items.forEach(item => {
                        // Only transition workflow status, do not touch item.insurance_validation.covered
                        item.status = data.status;
                        if (item.prior_authorization) {
                            item.prior_authorization.timeline = data.timeline;
                            item.prior_authorization.status = data.status;
                        }
                    });
                }
                
                // Update raw JSON
                if (!activeRequest.tracking) activeRequest.tracking = {};
                activeRequest.tracking.last_updated = data.last_updated;

                addLog(`Simulated status change to: ${newStatus}`, 'log-warn');
                showToast(`Status updated to ${newStatus}`, 'info');

                updateMetrics();
                renderActiveRequest();
                renderHistory();
            } catch (err) {
                console.error(err);
                showToast('Network error during simulation', 'error');
            }
        }

        // History Table
        function renderHistory() {
            const term = document.getElementById('search-hist').value.toLowerCase();
            const tbody = document.querySelector('#history-table tbody');
            tbody.innerHTML = '';

            const filtered = requestHistory.filter(r =>
                (r.auth_request_id || '').toLowerCase().includes(term) ||
                (r.status || '').toLowerCase().includes(term)
            );

            filtered.forEach(req => {
                const tr = document.createElement('tr');
                tr.onclick = () => { activeRequest = req; renderActiveRequest(); };

                let badge = 'badge-draft';
                if (req.status === 'Submitted') badge = 'badge-submitted';
                else if (req.status === 'Approved') badge = 'badge-approved';
                else if (req.status === 'Denied') badge = 'badge-denied';
                else if (req.status.includes('Pending') || req.status.includes('Info')) badge = 'badge-pending';

                const due = req.cms_timeliness ? new Date(req.cms_timeliness.decision_due).toLocaleDateString() : 'N/A';
                const primaryItem = (req.items && req.items.length > 0) ? req.items[0] : req;
                const ins = primaryItem.insurance_validation || {};
                const medName = ins.medication || '-';
                const payerName = ins.payer || (req.tracking?.payer_ref ? req.tracking.payer_ref.split('-')[0] : 'Unknown');

                tr.innerHTML = `
                <td><strong>${req.auth_request_id || '-'}</strong></td>
                <td>${medName}</td>
                <td>${payerName}</td>
                <td><span class="badge ${badge}">${req.status}</span></td>
                <td>${due}</td>
            `;
                tbody.appendChild(tr);
            });
        }

        function updateMetrics() {
            const getIns = r => (r.items && r.items.length > 0) ? r.items[0].insurance_validation : r.insurance_validation;

            document.getElementById('met-total').textContent = requestHistory.length;
            document.getElementById('met-cov-app').textContent = requestHistory.filter(r => getIns(r)?.covered).length;
            document.getElementById('met-cov-den').textContent = requestHistory.filter(r => getIns(r) && !getIns(r).covered).length;
            document.getElementById('met-pa-req').textContent = requestHistory.filter(r => getIns(r)?.requires_prior_auth).length;
            document.getElementById('met-pa-not-req').textContent = requestHistory.filter(r => getIns(r) && !getIns(r).requires_prior_auth).length;

            const insPayments = requestHistory.map(r => getIns(r)?.insurance_payment || 0);
            const ptPayments = requestHistory.map(r => getIns(r)?.patient_payment || 0);
            const avgIns = insPayments.length ? (insPayments.reduce((a, b) => a + b, 0) / insPayments.length) : 0;
            const avgPt = ptPayments.length ? (ptPayments.reduce((a, b) => a + b, 0) / ptPayments.length) : 0;

            document.getElementById('met-avg-ins').textContent = '$' + avgIns.toFixed(2);
            document.getElementById('met-avg-pt').textContent = '$' + avgPt.toFixed(2);

            const approvedCount = requestHistory.filter(r => r.status === 'Approved').length;
            const approvalRate = requestHistory.length ? Math.round((approvedCount / requestHistory.length) * 100) : 0;
            document.getElementById('met-app-rate').textContent = approvalRate + '%';
        }

        function copyJSON() {
            if (!activeRequest) return;
            navigator.clipboard.writeText(JSON.stringify(activeRequest, null, 2));
            showToast('JSON copied to clipboard', 'success');
        }

        function exportData(type) {
            if (requestHistory.length === 0) {
                showToast('No data to export', 'warning');
                return;
            }
            let content, mime, name;
            if (type === 'json') {
                content = JSON.stringify(requestHistory, null, 2);
                mime = 'application/json'; name = 'pa_export.json';
            } else {
                content = 'AuthID,Status\n' + requestHistory.map(r => `${r.auth_request_id},${r.status}`).join('\n');
                mime = 'text/csv'; name = 'pa_export.csv';
            }
            const blob = new Blob([content], { type: mime });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a'); a.href = url; a.download = name; a.click();
            URL.revokeObjectURL(url);
            addLog(`Exported ${requestHistory.length} records to ${type.toUpperCase()}`);
        }
    