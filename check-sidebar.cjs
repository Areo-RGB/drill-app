const puppeteer = require('puppeteer');
const path = require('path');

async function checkSidebar() {
    console.log('Launching browser...');
    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();

    // Set mobile viewport
    await page.setViewport({ width: 375, height: 812 });

    console.log('Navigating to localhost:5174...');
    await page.goto('http://localhost:5174/', { waitUntil: 'networkidle0' });

    console.log('Waiting for page to load...');
    await new Promise(r => setTimeout(r, 2000));

    // Click the hamburger menu
    console.log('Looking for hamburger menu...');
    const menuButton = await page.$('button[aria-label="Open menu"]');
    if (menuButton) {
        console.log('Clicking hamburger menu...');
        await menuButton.click();
        await new Promise(r => setTimeout(r, 1000));
    } else {
        console.log('Could not find hamburger menu button!');
    }

    // Take screenshot
    const screenshotPath = path.join(__dirname, 'sidebar-check.png');
    console.log(`Taking screenshot to ${screenshotPath}...`);
    await page.screenshot({ path: screenshotPath, fullPage: false });

    console.log('Screenshot saved!');

    // Also get the computed background color of the sidebar
    const sidebarBg = await page.evaluate(() => {
        const drawer = document.querySelector('[class*="fixed"][class*="left-0"][class*="z-"]');
        if (drawer) {
            const style = window.getComputedStyle(drawer);
            return {
                backgroundColor: style.backgroundColor,
                opacity: style.opacity,
                zIndex: style.zIndex,
                position: style.position
            };
        }
        return null;
    });

    console.log('Sidebar computed styles:', sidebarBg);

    await browser.close();
    console.log('Done!');
}

checkSidebar().catch(console.error);
