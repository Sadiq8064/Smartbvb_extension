(function() {
    let retryCount = 0;
    const maxRetries = 5;
    let isProcessing = false;

    function processAndRunOCR() {
        if (isProcessing) return;
        isProcessing = true;

        const img = document.getElementById('captcha');
        const input = document.getElementById('securityCode');
        const reloadBtn = document.getElementById('reloadCaptcha');
        
        if (!img || !input) {
            isProcessing = false;
            return;
        }

        input.value = "Reading captcha...";

        const scale = 3;
        const canvas = document.createElement('canvas');
        canvas.width = (img.width || img.naturalWidth || 120) * scale;
        canvas.height = (img.height || img.naturalHeight || 40) * scale;
        const ctx = canvas.getContext('2d');
        
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const avg = (r + g + b) / 3;
            
            if (avg < 150) { 
                data[i] = 0;
                data[i+1] = 0;
                data[i+2] = 0;
            } else {
                data[i] = 255;
                data[i+1] = 255;
                data[i+2] = 255;
            }
        }
        ctx.putImageData(imageData, 0, 0);
        
        Tesseract.recognize(
            canvas.toDataURL('image/png'),
            'eng',
            { 
              logger: m => console.log("Smartbvb OCR: ", m.status, Math.round(m.progress * 100) + "%"),
              tessedit_char_whitelist: '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
            }
        ).then(({ data: { text } }) => {
            isProcessing = false;
            const cleanText = text.replace(/[^a-zA-Z0-9]/g, '');
            console.log("Smartbvb OCR Extracted:", cleanText);

            if (cleanText.length !== 5) {
                console.log(`Captcha not 5 chars (Got: ${cleanText}). Reloading automatically...`);
                input.value = "Reloading captcha...";

                if (reloadBtn) reloadBtn.click(); 
            } else {
                input.value = cleanText;
                
                input.dispatchEvent(new Event('input', { bubbles: true }));
                input.dispatchEvent(new Event('change', { bubbles: true }));
                input.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
                

                let existingChip = document.getElementById('smartbvb-chip');
                if (existingChip) existingChip.remove();
                
                const loginBtnContainer = document.querySelector('.uk-margin.uk-text-right');
                if (loginBtnContainer) {
                    const chip = document.createElement('div');
                    chip.id = 'smartbvb-chip';
                    chip.style.backgroundColor = '#d4edda';
                    chip.style.color = '#155724';
                    chip.style.padding = '8px 12px';
                    chip.style.borderRadius = '4px';
                    chip.style.marginBottom = '15px';
                    chip.style.fontSize = '13px';
                    chip.style.textAlign = 'center';
                    chip.style.border = '1px solid #c3e6cb';
                    chip.innerHTML = '<strong>✅ Auto-filled!</strong> Please cross-verify the captcha before logging in.';
                    loginBtnContainer.insertBefore(chip, loginBtnContainer.firstChild);
                }

                console.log("Smartbvb OCR Success:", cleanText);
            }
        }).catch(err => {
            isProcessing = false;
            input.value = "";
            input.placeholder = "OCR Failed";
            console.error("Smartbvb OCR Error:", err);
        });
    }

    function initOCR() {
        const img = document.getElementById('captcha');
        if (!img) return;


        img.addEventListener('load', () => {
            if (window.Tesseract) {
                processAndRunOCR();
            }
        });


        if (window.Tesseract) {
            if (img.complete && img.naturalWidth > 0) processAndRunOCR();
        } else {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
            script.onload = () => {

                if (img.complete && img.naturalWidth > 0) processAndRunOCR();
            };
            document.head.appendChild(script);
        }
    }
    
    setTimeout(initOCR, 800);
})();
