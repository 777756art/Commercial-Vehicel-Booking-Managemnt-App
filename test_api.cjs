const http = require('http');

const data = JSON.stringify({
    vehicleType: '10-ton',
    pickupLocation: 'Downtown North',
    dropoffLocation: 'Industrial Park',
    hours: 4
});

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/pricing/estimate',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
        try {
            const json = JSON.parse(body);
            console.log('--- PRICING API TEST ---');
            console.log(JSON.stringify(json, null, 2));
            if (json.weatherOverride) {
                console.log('\u2705 Weather Override field found');
                if (json.weatherOverride.active) {
                    console.log('   Condition: ' + json.weatherOverride.type + ' (' + json.weatherOverride.factor + ')');
                } else {
                    console.log('   Condition: Clear (1.0x)');
                }
            } else {
                console.log('\u274c Weather Override field missing');
            }
        } catch (e) {
            console.error('Failed to parse response:', body);
        }
    });
});

req.on('error', (e) => {
    console.error(`Problem with request: ${e.message}`);
});

req.write(data);
req.end();
