const testPuppeteer = async () => {
    const { default: puppeteer } = await import("puppeteer");

    let browser;

    try {
        console.log("Launching Chrome...");

        browser = await puppeteer.launch({
            headless: false,

            executablePath:
                "C:\\Users\\R\\.cache\\puppeteer\\chrome\\win64-146.0.7680.31\\chrome-win64\\chrome.exe",

            protocolTimeout: 120000,
            timeout: 60000,

            args: [
                "--no-sandbox",
                "--disable-setuid-sandbox"
            ]
        });

        console.log("Chrome launched!");

        const page = await browser.newPage();

        console.log("New page created!");

        await page.setContent(`
            <html>
                <body>
                    <h1>ID Card Generator Test</h1>
                </body>
            </html>
        `);

        console.log("HTML loaded successfully!");

    } catch (error) {
        console.error("PUPPETEER TEST FAILED:", error);

    } finally {
        if (browser) {
            await browser.close();
            console.log("Browser closed.");
        }
    }
};

testPuppeteer();