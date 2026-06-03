/**
 * Formats order details and generates a WhatsApp Click-to-Chat link
 * for the boutique's ordering flow.
 */
export const generateWhatsAppLink = (order) => {
  const shopNumber = process.env.WHATSAPP_PHONE_NUMBER || '919876543210';
  
  let message = `🛍️ *NEW ORDER - ELEGANCE BOUTIQUE* 🛍️\n\n`;
  message += `*Order Ref:* ${order.orderNumber}\n`;
  message += `*Date:* ${new Date(order.createdAt).toLocaleDateString()}\n\n`;
  
  message += `*Customer Details:*\n`;
  message += `👤 Name: ${order.shippingDetails.name}\n`;
  message += `📞 Phone: ${order.shippingDetails.phone}\n\n`;
  
  message += `*Items Ordered:*\n`;
  message += `------------------------------------------\n`;
  order.orderItems.forEach((item) => {
    const sizeStr = item.selectedSize ? ` [Size: ${item.selectedSize}]` : '';
    const colorStr = item.selectedColor ? ` [Color: ${item.selectedColor}]` : '';
    message += `• ${item.quantity}x *${item.name}*${sizeStr}${colorStr}\n`;
    message += `  Price: ₹${item.price.toFixed(2)} each\n\n`;
  });
  message += `------------------------------------------\n`;
  
  message += `*Total Amount:* ₹${order.totalPrice.toFixed(2)}\n\n`;
  
  message += `*Delivery Address:*\n`;
  message += `📍 Address: ${order.shippingDetails.address}\n`;
  message += `🏙️ City: ${order.shippingDetails.city} - ${order.shippingDetails.postalCode}\n\n`;
  
  message += `Please confirm my order and share the payment details. Thank you! ✨`;

  // Encode text for URL
  const encodedText = encodeURIComponent(message);
  
  // Return the full WhatsApp Click-to-Chat API endpoint URL
  return `https://wa.me/${shopNumber}?text=${encodedText}`;
};
