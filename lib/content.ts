// Original policy and help text for SVS Mart. Review with your legal advisor before going live.
import { SITE } from './site';

export type InfoPage = { title: string; intro: string; sections: [string, string[]][] };

export const PAGES: Record<string, InfoPage> = {
  about: {
    title: 'About Us',
    intro: 'At SVS Mart, we have been supplying high-quality products to retail shops at wholesale prices for the past 6 years.\n\nNow, we bring the same wholesale prices directly to you! Shop for all your daily essentials at affordable prices, with guaranteed quality and convenient shopping.',
    sections: [
      ['Our story', [`${SITE.name} is run by ${SITE.legalName} in Nellore, serving families in the neighbourhood. We stock everyday groceries, fresh produce, household and personal care products, and deliver across our service area.`]],
      ['What we promise', ['Fresh produce sourced from local farms every morning.', 'Every packaged item checked for expiry and damage before it leaves the store.', 'No hidden charges.']],
      ['Our team', ['Our pickers, packers and delivery riders are local people who know the area. When you call us, you talk to someone in the store — not a call centre.']],
    ],
  },
  help: {
    title: 'Help & FAQs',
    intro: 'Answers to the questions we hear most. Still stuck? Call us or use the contact form.',
    sections: [
      ['How fast is delivery?', [`Most orders arrive in 15–40 minutes during delivery hours (${SITE.deliveryHours}). You can also pick a scheduled slot at checkout.`]],
      ['What does delivery cost?', [`Delivery is free on orders above ₹${SITE.freeDeliveryAbove}. Below that, a flat ₹${SITE.deliveryFee} fee applies.`]],
      ['Which payment methods do you accept?', ['Cash on Delivery. You can pay in cash, or scan our UPI QR at the door with Google Pay, PhonePe, Paytm, BHIM or another UPI app.']],
      ['How does “Upload My List” work?', ['Upload a photo of your handwritten list or a WhatsApp screenshot with your phone number. Our team calls you to confirm items, prices and substitutes, then packs and delivers the order.']],
      ['Can I cancel my order?', ['Yes — you can cancel from My Orders until the order is packed. After that, call customer care and we will help.']],
      ['What if an item is missing or damaged?', ['Tell the rider at the door or contact us within 24 hours. We will refund or replace the item. See our Refund & Cancellation policy for details.']],
      ['Do you deliver to my area?', ['Choose your area or pincode when you first visit. If it is not listed, we do not deliver there yet — but we are expanding, so check back soon.']],
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    intro: `This policy explains what information ${SITE.name} (operated by ${SITE.legalName}) collects, why, and the choices you have. Last updated: December 2026.`,
    sections: [
      ['Information we collect', ['Account details you give us: name, mobile number, email and delivery addresses.', 'Order details: items purchased, payment method (we never store full card or UPI PIN details) and delivery instructions.', 'Grocery list photos you upload, used only to prepare your order.', 'Basic device and usage data to keep the site secure and working.', 'If you sign in, a cookie that keeps you signed in for up to 30 days. We do not use it for advertising.']],
      ['How we use it', ['To process and deliver your orders and contact you about them.', 'To email you a one-time code when you sign in.', 'To improve our product range, pricing and service.', 'To send offers, only if you opt in. You can unsubscribe at any time.']],
      ['Sharing', ['We share only what is needed with our payment processor, our delivery staff and the email service that sends sign-in codes. We do not sell your personal information.']],
      ['Retention & deletion', ['We keep order records as required by tax law. You can delete your account from My Account → Delete Account, or by contacting us.']],
      ['Contact', [`Questions about privacy? Email ${SITE.email} or call ${SITE.phone}.`]],
    ],
  },
  terms: {
    title: 'Terms of Service',
    intro: `${SITE.name} is operated by ${SITE.legalName} (GSTIN ${SITE.gstin}, FSSAI Lic. No. ${SITE.fssai}), ${SITE.address}. By using this website you agree to these terms. Please read them carefully.`,
    sections: [
      ['Orders', ['An order is confirmed once you receive an order ID. We may cancel an order if an item is out of stock, the address is outside our service area, or the price shown was clearly an error — you will be informed and refunded if you paid online.']],
      ['Prices & availability', ['Prices include applicable taxes and may change without notice. Fresh produce weights can vary slightly; you are charged for the quantity delivered.']],
      ['Your account', ['Never share a sign-in code. We will not ask you for it. You are responsible for activity on your account. Provide accurate contact and address details so we can deliver.']],
      ['Acceptable use', ['Do not misuse the website, attempt to disrupt it, or place fraudulent orders. We may suspend accounts that do.']],
      ['Liability', ['We take care to describe products accurately, but packaging and labels from manufacturers are the final reference for ingredients and allergens.']],
      ['Governing law', ['These terms are governed by the laws of India. Disputes are subject to the jurisdiction of the courts at Nellore, Andhra Pradesh.']],
    ],
  },
  'refund-policy': {
    title: 'Refund & Cancellation',
    intro: 'We want you to be happy with every order. Here is how cancellations, returns and refunds work.',
    sections: [
      ['Cancellations', ['You can cancel an order from My Orders until it is packed. Packed or dispatched orders can be refused at the door for prepaid refunds, minus any delivery fee.']],
      ['Returns at the door', ['Check your items when they arrive. Damaged, expired, wrong or missing items can be returned to the rider immediately.']],
      ['Returns within 24 hours', ['Packaged goods with an issue can be reported within 24 hours with a photo. Fresh produce is replaced if you are not satisfied with the quality.']],
      ['Non-returnable items', ['Opened personal care, baby care and hygiene products, and items without original packaging, unless they arrived damaged or expired.']],
      ['Refund timelines', ['UPI payments are refunded to the original account within 5–7 working days. Cash on Delivery refunds are made by UPI transfer or as store credit, as you prefer.']],
    ],
  },
};
