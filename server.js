const express = require('express');
const fs = require('fs');
const path = require('path');
const fontkit = require('@pdf-lib/fontkit');
const { mkdir } = require('node:fs/promises');
const {exec} = require('child_process');
const { PDFDocument, StandardFonts, rgb, BlendMode } = require('pdf-lib');
const cors = require('cors');
const app = express();
app.use(cors()); // Enable CORS for all origins
app.use(express.static("./"));
app.use(express.json({limit:"1gb"})); // Increase limit for large PDFs
// app.get('/' , async(req,res)=>{
//     res.sendFile(path.resolve('./' , 'index.html') );
// })
app.post('/upload', async (req, res) => {
    
    try {
        if (!req.body) {
            return res.status(400).send('Missing pdfBase64 or text');
        }
        let storagePath = path.resolve(__dirname , '../Archive','./درخواست تولید' , `./Ref_` + req.body[0].reference);
        const fontPath = path.join(__dirname, 'Vazir.TTF');
        const fontBytes = fs.readFileSync(fontPath);
        if(!fs.existsSync(storagePath)){
            mkdir(storagePath, { recursive: true })
        }
        fs.writeFileSync(path.join( storagePath, req.body[0].reference + '.'+req.body[0].imgExt) , Buffer.from(req.body[0].refImg, 'base64'))
        // Load custom font as buffer
        for (let x = 0; x < req.body.length; x++) {
            const data = req.body[x];
            const pdfBuffer = Buffer.from(data.pdf, 'base64');
            const pdfDoc = await PDFDocument.load(pdfBuffer);
            pdfDoc.registerFontkit(fontkit);
            const customFont = await pdfDoc.embedFont(fontBytes);
            const firstPage = pdfDoc.getPages()[0];
            //* Refrence
            firstPage.drawText(correction("رفرنس:"), {
                x: 750,
                y: 570,
                size: 13,
                font: customFont,
                color: rgb(0, 0, 0),
            });
            firstPage.drawText(correction(data.reference ?? ""), {
                x: 700,
                y: 570,
                size: 13,
                font: customFont,
                color: rgb(0, 0, 0),
            });
            //* Product ID
            firstPage.drawText(correction("کد محصول:"), {
                x: 750,
                y: 555,
                size: 13,
                font: customFont,
                color: rgb(0, 0, 0),
            });
            firstPage.drawText(correction(data.productIDText ?? ""), {
                x: 700,
                y: 555,
                size: 13,
                font: customFont,
                color: rgb(0, 0, 0),
            });
            //* Formula ID
            firstPage.drawText(correction("کد فرمول:"), {
                x: 750,
                y: 540,
                size: 13,
                font: customFont,
                color: rgb(0, 0, 0),
            });
            firstPage.drawText(correction(data.formulaTextID ?? ""), {
                x: 700,
                y: 540,
                size: 13,
                font: customFont,
                color: rgb(0, 0, 0),
            });
            //* KND ID
            firstPage.drawText(correction("کد کی ان دی:"), {
                x: 750,
                y: 525,
                size: 13,
                font: customFont,
                color: rgb(0, 0, 0),
            });
            firstPage.drawText(correction(data.kndTextID ?? ''), {
                x: 700,
                y: 525,
                size: 13,
                font: customFont,
                color: rgb(0, 0, 0),
            });
            //* Description
            firstPage.drawText(correction(data.addDescriptionText), {
                x: 350,
                y: 413,
                size: 13,
                font: customFont,
                color: rgb(0, 0, 0),
            });
            //* Reference Type
            firstPage.drawText(correction(data.requestTypeText) ?? '', {
                x: 60,
                y: 540,
                size: 20,
                font: customFont,
                color: rgb(0, 0, 0),
            });
            //* Date-Time
            firstPage.drawText(correction(new Date().toLocaleString('fa-IR' , {
                    year: 'numeric',
		            month: '2-digit',
		            day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                    timeZone: 'Asia/Tehran',
                })), {
                x: 500,
                y: 540,
                size: 13,
                font: customFont,
                color: rgb(0, 0, 0),
            });
            //* Date-Time
            firstPage.drawText("HojjatRezaei-0485580", {
                x: 1,
                y: 1,
                size: 1,
                font: customFont,
                color: rgb(0, 0, 0),
            });
            fs.writeFileSync(path.join( storagePath, data.fileName) , await pdfDoc.save())
        }
        res.status(200).send(JSON.stringify({}));
    } catch (error) {
        console.error(error);
        if(error.code ==='EBUSY' && error.syscall === 'open'){
res.status(410).send('Error processing PDF');
        }else{
res.status(500).send('Error processing PDF');
        }
    }
});
exec('kill -9 $(lsof -t -i:52645)');
app.listen(52645, () => {
    console.log('Server running on port 52645')
});


function fixDirection(txt){
    return txt.split('').reverse().join('');
}

function correction(txt){
    //* Regexp Version
    const replacement = {
        '۰': '0',
        '۱': '1',
        '۲': '2',
        '۳': '3',
        '۴': '4',
        '۵': '5',
        '۶': '6',
        '۷': '7',
        '۸': '8',
        '۹': '9',
        ي: 'ی',
        ة: 'ه',
        ؤ: 'و',
        إ: 'ا',
        أ: 'ا',
        '؟': '?',
        '\n': '',
        'ً': '',
        'ٌ': '',
        'ٍ': '',
        'َ': '',
        'ُ': '',
        'ِ': '',
        'ّ': '',
        ـ: '',
    };
    const regex = new RegExp(Object.keys(replacement).join('|'), 'g');
    const firstCorrect = txt.toString().replace(regex, (match) => replacement[match]);
    return firstCorrect;
}