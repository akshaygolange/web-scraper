
import { updateProductDetails } from "../services/productDetails.service.js";
export const scrapeProductDetails = async (page,url) => {


  await page.goto(url, {
    waitUntil: "domcontentloaded",
      timeout: 60000,
  });

  const heading = await page.locator("h1").textContent();

  console.log("Heading:", heading);

  const [title, author] = heading.split(" by ");

  console.log("Title:", title);
  console.log("Author:", author);


  
  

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


  const productDetails = {
    title,
    author,
    price: numericPrice,
    sourceUrl: url,
  };

  console.log(productDetails);

  await updateProductDetails(productDetails);

  console.log("Product details updated");

  

};
