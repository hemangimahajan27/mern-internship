
const cart = [
    { id: 1, name: "Laptop", price: 50000, quantity: 1 },
    { id: 2, name: "Mouse", price: 500, quantity: 2 },
    { id: 3, name: "Keyboard", price: 1200, quantity: 1 },
    { id: 4, name: "Headphones", price: 2000, quantity: 2 },
    { id: 5, name: "Monitor", price: 12000, quantity: 1 }
];

// Function to calculate total cart value
function calculateCartValue(products) {
    return products.reduce((total, product) => {
        return total + product.price * product.quantity;
    }, 0);
}

// Calculate total number of products
const totalProducts = cart.length;

// Calculate total quantity
const totalQuantity = cart.reduce((total, product) => {
    return total + product.quantity;
}, 0);

// Calculate total cart value
const totalCartValue = calculateCartValue(cart);

// Display cart details
console.log("Shopping Cart");
console.log("-------------------------");

cart.forEach(product => {
    console.log(
        product.name,
        "| Price:", product.price,
        "| Quantity:", product.quantity
    );
});

console.log("-------------------------");
console.log("Total Number of Products:", totalProducts);
console.log("Total Quantity:", totalQuantity);
console.log("Total Cart Value: ₹" + totalCartValue);
