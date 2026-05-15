// server.js
const http = require('http');
const fs = require('fs');

const server = http.createServer((req, res) => {
    const url = req.url;
    const method = req.method;

    console.log(`Received ${method} request for ${url}`);

    // GET / - Home
    if (url === '/' && method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        return res.end('Welcome to the Home Page');
    }

    // GET /contact - Show the form
    if (url === '/contact' && method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        return res.end(`
            <html>
                <head><title>Contact</title></head>
                <body>
                    <h1>Contact Us</h1>
                    <form method="POST" action="/contact">
                        <label>Name: <input type="text" name="name" placeholder="Your name" /></label>
                        <br/><br/>
                        <button type="submit">Submit</button>
                    </form>
                </body>
            </html>
        `);
    }

    // POST /contact - Handle form submission
    if (url === '/contact' && method === 'POST') {
        let body = '';

        // Collect data chunks
        req.on('data', chunk => {
            body += chunk.toString();
        });

        // All data received
        req.on('end', () => {
            console.log('Raw body:', body); // e.g. name=John

            // Parse the URL-encoded form data
            const params = new URLSearchParams(body);
            const name = params.get('name');

            console.log('Name submitted:', name);

            // Append to submissions.txt
            fs.appendFile('submissions.txt', name + '\n', (err) => {
                if (err) {
                    res.writeHead(500, { 'Content-Type': 'text/plain' });
                    return res.end('Error saving submission.');
                }

                res.writeHead(200, { 'Content-Type': 'text/html' });
                return res.end(`
                    <html>
                        <body>
                            <h1>Thanks, ${name}!</h1>
                            <p>Your submission was saved.</p>
                            <a href="/contact">Go back</a>
                        </body>
                    </html>
                `);
            });
        });

        return; // Important: stop here, don't fall through to 404
    }

    // 404 fallback
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('404 Not Found');
});

server.listen(3000, () => {
    console.log('Server is running at http://localhost:3000');
});