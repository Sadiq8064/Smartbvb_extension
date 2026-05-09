
chrome.storage.local.get(['usn', 'dob'], function(data) {

  if (data.usn) {
    const usnInput = document.getElementById('username');
    if(usnInput) usnInput.value = data.usn;
  }
  

  if (data.dob) {

    const parts = data.dob.split('-');
    if(parts.length === 3) {
      const yyyy = document.getElementById('yyyy');
      const mm = document.getElementById('mm');
      const dd = document.getElementById('dd');
      
      if(yyyy) yyyy.value = parts[0];
      if(mm) mm.value = parts[1];
      if(dd) {

        let dayValue = parts[2];
        let found = false;
        for (let i=0; i<dd.options.length; i++) {
           if (dd.options[i].value.trim() === dayValue) {
               dd.value = dd.options[i].value;
               found = true;
               break;
           }
        }
        if(!found) dd.value = dayValue;
      }
      

      if(yyyy) yyyy.dispatchEvent(new Event('change'));
    }
  }
});


const ocrScript = document.createElement('script');
ocrScript.src = chrome.runtime.getURL('inject.js');
document.head.appendChild(ocrScript);


function goFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().then(() => {
            document.removeEventListener('click', goFullscreen);
        }).catch(err => {
            console.warn(`Error attempting to enable fullscreen: ${err.message}`);
        });
    } else {
        document.removeEventListener('click', goFullscreen);
    }
}
document.addEventListener('click', goFullscreen);
