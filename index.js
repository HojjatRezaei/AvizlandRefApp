document.getElementById('pdf-file').addEventListener('input' , ()=>{
    //* For Each File Upload , Create New Rows For Inserting Data
    const pdfUploader = document.getElementById('pdf-file');
    const detailContainer = document.querySelector('#detailContainer > tbody');
    detailContainer.innerHTML = '';
    //* Remove All Rows
    if(pdfUploader.files.length !== 0){
        //* File Name // Product ID // Formul ID // KND ID // Description // 
        for (let x = 0; x < pdfUploader.files.length; x++) {
            const file = pdfUploader.files[x];
            const newRow = document.createElement('tr');
            const fileName =  document.createElement('td');
            fileName.innerHTML = file.name;
            const productID = document.createElement('td');
            productID.append(document.createElement('input'))
            const formulaID = document.createElement('td');
            formulaID.append(document.createElement('input'))
            const KNDID = document.createElement('td');
            KNDID.append(document.createElement('input'))
            const ProductDescription = document.createElement('td');
            ProductDescription.append(document.createElement('input'))
            newRow.append(fileName,productID,formulaID,KNDID,ProductDescription)
            detailContainer.append(newRow);
        }
    }
})
async function arrayBufferToBase64(buffer) {
    return new Promise((resolve, reject) => {
        const blob = new Blob([buffer], { type: 'application/pdf' });
        const reader = new FileReader();
        reader.onloadend = () => {
        const base64 = reader.result.split(',')[1];
        resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}
document.getElementById('upload-btn').addEventListener('click', async () => {
    const fileInput = document.getElementById('pdf-file');
    const refInput = document.getElementById('img-file');
    const refrenceID = document.getElementById('text-input').value;
    const requestTypeText =document.querySelector(`#request-type > option[value="${document.getElementById('request-type').value}"]`).textContent;
    const completeRequestDescription = document.getElementById('description-input').value;
    if (fileInput.files.length === 0) {
      alert('Please select a PDF file.');
      return;
    }
    try {
        if (!fileInput.files.length) {
            alert('Please select a PDF file');
            return;
        }
        if (!refInput.files.length) {
            alert('Please select a PDF file');
            return;
        }
        const dataList = [];
        const refImg = await arrayBufferToBase64(await refInput.files[0].arrayBuffer())
        for (let x = 0; x < fileInput.files.length; x++) {
            const fileItem = fileInput.files[x];
            const fileItemRow = document.querySelector(`#detailContainer > tbody > tr:nth-child(${x+1})`)
            const fileNameExtention = refInput.files[0].name.split('.'); 
            const obj = {
                refImg:refImg,
                imgExt:fileNameExtention[fileNameExtention.length - 1],
                pdf:await arrayBufferToBase64(await fileItem.arrayBuffer()),
                fileName:fileItem.name,
                reference:refrenceID,
                requestTypeText:requestTypeText,
                productIDText:fileItemRow.querySelector('td:nth-child(2) > input').value,
                formulaTextID:fileItemRow.querySelector('td:nth-child(3) > input').value,
                kndTextID:fileItemRow.querySelector('td:nth-child(4) > input').value,
                addDescriptionText:completeRequestDescription + ' - ' + fileItemRow.querySelector('td:nth-child(5) > input').value,
            };
            console.log(obj)
            dataList.push(obj)

        }
        const response = await fetch('./upload', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(dataList),
        });
        if(response.status === 410){
            alert('فایل باز است ، لطفا فایل را بنندییییییییییین')
            return;
        }
        if (!response.ok) {
            alert('Upload failed');
            return;
        }
        alert('انجام شد.');
        // Trigger download
        // const url = URL.createObjectURL(blob);
        // const a = document.createElement('a');
        // a.href = url;
        // a.download = 'modified.pdf';
        // a.click();
        // URL.revokeObjectURL(url);
    } catch (err) {
        console.log(err);
        alert(err.message);
    }
  });