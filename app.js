require('dotenv').config();
const express = require('express'); 
const app = express();
const Stripe = require('stripe')
const cors = require('cors');
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());


const stripe = new Stripe(process.env.STRIP_SECRET_KEY);

app.post('/create-checkout-session', async (req, res) => {
  const { amount } = req.body;
  try {
    const {product} =req.body;
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            unit_amount: product.price * 100, // Convert to cents
            product_data: {
              name: product.name,
              images: [product.image]
            }
          },
          quantity: 1,
        }
      ],
      mode: 'payment',
      success_url: `${process.env.CLIENT_URL}/success`,
      cancel_url: `${process.env.CLIENT_URL}/cancel`
    });

    res.json({ url: session.url });

  } catch (error) {
    console.error('Error creating payment intent:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});