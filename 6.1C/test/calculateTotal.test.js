const { expect } = require('chai');
const calculateTotal = require('../utils/calculateTotal');

describe('calculateTotal()', function () {

  describe('valid input', function () {
    it('adds the five seeded book prices', function () {
      const prices = ['29.99', '22.00', '22.00', '25.39', '31.99'];
      expect(calculateTotal(prices)).to.equal('131.37');
    });

    it('formats whole-dollar prices with two decimal places', function () {
      expect(calculateTotal(['10', '5'])).to.equal('15.00');
    });
  });

  describe('edge cases', function () {
    it('returns "0.00" for an empty list', function () {
      expect(calculateTotal([])).to.equal('0.00');
    });

    it('returns exactly "0.30" for 0.10 + 0.20, with no floating-point error', function () {
      expect(calculateTotal(['0.10', '0.20'])).to.equal('0.30');
    });
  });

  describe('invalid input', function () {
    it('throws when a price is not numeric', function () {
      expect(() => calculateTotal(['abc'])).to.throw(TypeError, 'Invalid price: abc');
    });

    it('throws when a price is negative', function () {
      expect(() => calculateTotal(['-5.00'])).to.throw(TypeError, 'Invalid price: -5.00');
    });

    it('throws when a price is a number instead of a string', function () {
      expect(() => calculateTotal([9.99])).to.throw(TypeError, 'Invalid price: 9.99');
    });

    it('throws when prices is not an array', function () {
      expect(() => calculateTotal('29.99')).to.throw(TypeError, 'prices must be an array');
    });
  });
});
