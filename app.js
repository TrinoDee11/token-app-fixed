const express = require('express');
const axios = require('axios');
const https = require('https');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');

app.get('/', (req, res) => {
  res.render('pages/home', { layout: 'layout' });
});

app.get('/tokens', (req, res) => {
  res.render('pages/form', { layout: 'layout', error: null, data: null });
});

app.post('/tokens', async (req, res) => {
  const { meter_number, date_from, date_to } = req.body;

  
  if (!meter_number || !date_from || !date_to) {
    return res.render('pages/form', {
      layout: 'layout',
      error: 'Please fill all fields.',
      data: null,
    });
  }

  const c_date_from = date_from.replace(/-/g, '');
  const c_date_to = date_to.replace(/-/g, '');

  const config = {
    method: 'get',
    url: `https://webportal.escom.mw/webportal-escom/rest/public/cms/prepaid/receipts/meterNumber/?dateFrom=${c_date_from}&dateTo=${c_date_to}&meterNumber=${meter_number}`,
    httpsAgent: new https.Agent({ rejectUnauthorized: false }),
  };
  try {
    const response = await axios.request(config);
    const results = Array.isArray(response.data) ? response.data : [];
    console.log('API Response:', results);
    

    res.render('pages/results', {
      layout: 'layout',
      data: results,
      meter_number,
      date_from,
      date_to,
    });
  } catch (error) {
    console.error('API ERROR:', error.message);
    res.render('pages/form', {
      layout: 'layout',
      error: 'Failed to fetch data. Please try again.',
      data: null,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
