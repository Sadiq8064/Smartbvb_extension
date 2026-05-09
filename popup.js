document.addEventListener('DOMContentLoaded', () => {
  const usnInput = document.getElementById('usn');
  const ddSelect = document.getElementById('dd');
  const mmSelect = document.getElementById('mm');
  const yyyySelect = document.getElementById('yyyy');
  const saveBtn = document.getElementById('saveBtn');
  const statusDiv = document.getElementById('status');


  for (let i = 1; i <= 31; i++) {
    const option = document.createElement('option');
    const val = i.toString().padStart(2, '0');
    option.value = val;
    option.textContent = val;
    ddSelect.appendChild(option);
  }


  for (let i = 1; i <= 12; i++) {
    const option = document.createElement('option');
    const val = i.toString().padStart(2, '0');
    option.value = val;
    option.textContent = val;
    mmSelect.appendChild(option);
  }


  for (let i = 2000; i <= 2015; i++) {
    const option = document.createElement('option');
    option.value = i.toString();
    option.textContent = i.toString();
    yyyySelect.appendChild(option);
  }


  chrome.storage.local.get(['usn', 'dob'], (data) => {
    if (data.usn) usnInput.value = data.usn;
    if (data.dob) {

      const parts = data.dob.split('-');
      if (parts.length === 3) {
        yyyySelect.value = parts[0];
        mmSelect.value = parts[1];
        ddSelect.value = parts[2];
      }
    }
  });


  saveBtn.addEventListener('click', () => {
    const usn = usnInput.value.trim();
    const dd = ddSelect.value;
    const mm = mmSelect.value;
    const yyyy = yyyySelect.value;
    
    if (!dd || !mm || !yyyy) {
      statusDiv.style.color = '#ef4444';
      statusDiv.textContent = 'Please select a valid date';
      setTimeout(() => { statusDiv.textContent = ''; }, 2500);
      return;
    }

    const dob = `${yyyy}-${mm}-${dd}`;
    
    chrome.storage.local.set({ usn, dob }, () => {
      statusDiv.style.color = '#4ade80';
      statusDiv.textContent = 'Saved successfully!';
      setTimeout(() => {
        statusDiv.textContent = '';
      }, 2500);
    });
  });
});
