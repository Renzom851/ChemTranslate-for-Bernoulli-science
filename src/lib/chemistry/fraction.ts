function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;

  while (y !== 0n) {
    const remainder = x % y;
    x = y;
    y = remainder;
  }

  return x || 1n;
}

export function lcmBigInt(a: bigint, b: bigint): bigint {
  const x = a < 0n ? -a : a;
  const y = b < 0n ? -b : b;
  return (x / gcdBigInt(x, y)) * y;
}

export function lcmMany(values: bigint[]) {
  return values.reduce((current, value) => lcmBigInt(current, value), 1n);
}

export function gcdMany(values: bigint[]) {
  return values.reduce((current, value) => gcdBigInt(current, value), 0n);
}

export class Fraction {
  readonly numerator: bigint;
  readonly denominator: bigint;

  constructor(numerator: bigint | number, denominator: bigint | number = 1n) {
    let nextNumerator = BigInt(numerator);
    let nextDenominator = BigInt(denominator);

    if (nextDenominator === 0n) {
      throw new Error("Cannot divide by zero while balancing the equation.");
    }

    if (nextDenominator < 0n) {
      nextNumerator = -nextNumerator;
      nextDenominator = -nextDenominator;
    }

    const divisor = gcdBigInt(nextNumerator, nextDenominator);
    this.numerator = nextNumerator / divisor;
    this.denominator = nextDenominator / divisor;
  }

  static zero() {
    return new Fraction(0n);
  }

  static one() {
    return new Fraction(1n);
  }

  get isZero() {
    return this.numerator === 0n;
  }

  add(other: Fraction) {
    return new Fraction(
      this.numerator * other.denominator + other.numerator * this.denominator,
      this.denominator * other.denominator
    );
  }

  sub(other: Fraction) {
    return this.add(other.neg());
  }

  mul(other: Fraction) {
    return new Fraction(this.numerator * other.numerator, this.denominator * other.denominator);
  }

  div(other: Fraction) {
    return new Fraction(this.numerator * other.denominator, this.denominator * other.numerator);
  }

  neg() {
    return new Fraction(-this.numerator, this.denominator);
  }
}
