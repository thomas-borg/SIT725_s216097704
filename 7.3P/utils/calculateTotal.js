// Pattern for a valid price: whole dollars with up to 2 decimal places
const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/;

// Add up a list of price strings and return the total as a string with 2 decimal places
function calculateTotal(prices) {
  if (!Array.isArray(prices)) {
    throw new TypeError('prices must be an array');
  }

  let totalCents = 0;
  for (const price of prices) {
    if (typeof price !== 'string' || !PRICE_PATTERN.test(price)) {
      throw new TypeError(`Invalid price: ${price}`);
    }
    totalCents += Math.round(Number(price) * 100);
  }

  return (totalCents / 100).toFixed(2);
}

module.exports = calculateTotal;
