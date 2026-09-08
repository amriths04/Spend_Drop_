import React from "react";

interface BucketProps {
  name: string;
  emoji: string;
  color: string;
  amount?: string;
  count?: number;
  onDrop?: (e: React.DragEvent<HTMLDivElement>) => void;
}

const Bucket: React.FC<BucketProps> = ({
  name,
  emoji,
  color,
  amount = "₹0",
  count = 0,
  onDrop,
}) => {
  const isEntertainment = name.toLowerCase() === 'entertainment';
  const isBills = name.toLowerCase() === 'bills';
  const isShopping = name.toLowerCase() === 'shopping';
  const isTransport = name.toLowerCase() === 'transport';
  const isIncome = name.toLowerCase() === 'income';
  const isFood = name.toLowerCase().includes('food');

  return (
    <div
      className={`bucket${isBills ? ' bucket-bills' : ''}${isShopping ? ' bucket-cart' : ''}${isTransport ? ' bucket-transport' : ''}${isFood ? ' bucket-food' : ''}${isIncome ? ' bucket-income' : ''}${isEntertainment ? ' bucket-entertainment' : ''}`}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      style={{
        "--bucket-color": color,
      } as React.CSSProperties}
    >
      {isIncome ? (
        <div className="bucket-income-image-container">
          <img
            src="/images/income.png"
            alt="Income"
            className="bucket-income-image"
          />
        </div>
      ) : isShopping ? (
        <div className="bucket-cart-image-container">
          <img
            src="/images/shopping-cart.png"
            alt="Shopping cart"
            className="bucket-cart-image"
          />
        </div>
      ) : isTransport ? (
        <div className="bucket-transport-image-container">
          <img
            src="/images/transport.png"
            alt="Transport"
            className="bucket-transport-image"
          />
        </div>
      ) : isFood ? (
        <div className="bucket-food-image-container">
          <img
            src="/images/food.png"
            alt="Food"
            className="bucket-food-image"
          />
        </div>
      ) : isEntertainment ? (
        <div className="bucket-entertainment-image-container">
          <img
            src="/images/entertainment.png"
            alt="Entertainment"
            className="bucket-entertainment-image"
          />
        </div>
      ) : isBills ? (
        <div className="bucket-bills-image-container">
          <img
            src="/images/bills.png"
            alt="Bills"
            className="bucket-bills-image"
          />
        </div>
      ) : (
        <>
          {/* Bucket */}
          <div className="bucket-container">
            <div className="bucket-rim" />
            <div className="bucket-body">
              <div className="bucket-highlight" />
              <div className="bucket-shadow" />
              <div className="bucket-handle left" />
              <div className="bucket-handle right" />
            </div>

            <div className="bucket-item">
              {emoji}
            </div>
          </div>
        </>
      )}

      {/* Information */}
      <h3>{name}</h3>

      <div className="bucket-amount">
        {amount}
      </div>

      <div className="bucket-count">
        {count} transactions
      </div>
    </div>
  );
};

export default Bucket;
