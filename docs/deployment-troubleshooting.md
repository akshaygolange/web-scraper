# Web Scraper & Product Explorer — Deployment Troubleshooting

## 1. Project Deployment Details

- **Frontend:** React + Vite (Vercel)
- **Backend:** Node.js + Express (Render)
- **Database:** MongoDB Atlas
- **Scraping:** Playwright
- **Repository:** https://github.com/akshaygolange/web-scraper
- **Branch:** `main`
- **Frontend:** https://web-scraper-seven-nu.vercel.app
- **Backend:** https://web-scraper-zb6t.onrender.com

## 2. Problems Encountered & Solutions

### Issue 1: MongoDB DNS Error

**Error:**
```text
querySrv ENOTFOUND _mongodb._tcp.cluster0.g884fdg.mongodb.net
```

**Cause:**
MongoDB Atlas cluster was being created / unavailable.

**Solution:**
1. Open MongoDB Atlas.
2. Wait until Cluster0 is ready.
3. Copy the correct connection string from Connect → Drivers.
4. Update the MongoDB environment variable in Render.
5. Save and redeploy.

### Issue 2: MongoDB Authentication Failed

**Error:**
```text
bad auth : authentication failed
```

**Cause:**
MongoDB database username/password did not match the credentials in the connection string.

**Solution:**
1. Open Atlas → Security → Database Access.
2. Update the database user's password.
3. Update the connection string in Render.
4. Update the local backend `.env` file too.
5. Verify username and password.
6. URL-encode special characters in the password when necessary.
7. Redeploy.

**Important:** Render environment variables and local `.env` variables are separate.

### Issue 3: Local Backend Crashed

**Error:**
```text
bad auth : authentication failed
[nodemon] app crashed
```

**Cause:**
Local `.env` still contained outdated MongoDB credentials.

**Solution:**
Updated the local MongoDB connection string.

**Successful output:**
```text
MongoDB Connected
Server running on port 5000
```

### Issue 4: Scraping API Returned HTTP 500

**Error:**
```text
POST /api/products/.../scrape 500
```

**Cause:**
The scraper selected promotional text instead of the actual numeric price.

Example:
```text
Price: Flash Sale | Books from £2.49
price: NaN
```

The original conversion:
```js
const numericPrice = Number(price.replace("£", ""));
```

Failed because the entire promotional text could not be converted into a number.

**Fix applied:**
Extracted the numeric price using a regular expression.

```js
const priceText = await page
  .locator("text=/£\\d+\\.\\d{2}/")
  .first()
  .textContent();

console.log("Price text:", priceText);

const priceMatch = priceText?.match(/£\s*(\d+\.\d{2})/);

if (!priceMatch) {
  throw new Error("Unable to extract a valid book price");
}

const numericPrice = Number(priceMatch[1]);

console.log("Numeric price:", numericPrice);
```

**Note:** The first matching price may not always be the product's actual price. Inspect the product page and use a specific price selector for more reliable scraping.

## 3. Local Testing Workflow

Before deploying, test locally.

Start backend:
```powershell
npm start
```

Or, when using nodemon:
```powershell
npm run dev
```

Start frontend in another terminal:
```powershell
npm run dev
```

Test:
- Homepage
- Navigation categories
- Product listing
- Search
- Pagination
- Product details
- Price extraction
- Scraping / re-scraping

## 4. Git Deployment Workflow

Check changes:
```powershell
git status
```

Stage:
```powershell
git add backend/scrapers/productDetails.scraper.js
```

Commit:
```powershell
git commit -m "fix: improve product price extraction"
```

Push:
```powershell
git push origin main
```

Then check Render deployment.

Build command:
```bash
npm install && npm run build
```

Start command:
```bash
npm start
```

Playwright browser installation:
```bash
PLAYWRIGHT_BROWSERS_PATH=0 npx playwright install chromium
```

## 5. Final Verification

Successful Render logs:
```text
MongoDB Connected
Server running on port 10000
Your service is live
```

API navigation test:
```text
GET /api/navigation → 200
```

Product API test:
```text
GET /api/products → 200
```

Scraping test:
```text
POST /api/products/:slug/scrape → successful
```

A `GET / 404` is not necessarily a problem if the backend does not define a root route. Test actual API endpoints instead.

## 6. Important Interview Explanation

**Question: Tell me about a real production issue you solved.**

Answer:

"When I redeployed my Web Scraper application, the scraping API started returning HTTP 500 errors. I checked the Render logs and found that the price extraction logic was selecting promotional text instead of the actual product price, resulting in NaN. I corrected the extraction logic using regular expressions, tested it locally with Playwright, committed the fix to GitHub, and successfully redeployed the application on Render."

## 7. Key Learnings

- Read deployment logs before changing code.
- Understand the difference between DNS errors and authentication errors.
- Local `.env` and cloud environment variables are separate.
- Validate scraped data before saving it to MongoDB.
- Never assume the first matching price belongs to the product.
- Test locally before pushing production changes.
- Verify actual API endpoints rather than only the root URL.
- Never commit `.env` files or expose database credentials.