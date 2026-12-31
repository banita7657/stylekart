import api from "../api/axios";

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      reject(new Error("Could not load Razorpay"));
    };
    document.body.appendChild(script);
  });
}


export async function payOnline(order) {
  await loadRazorpay();
  const { data } = await api.post(`/orders/${order.id}/pay/`);
  if (data.is_paid) return true;

  const payment = await new Promise((resolve) => {
    const popup = new window.Razorpay({
      key: data.key,
      order_id: data.razorpay_order_id,
      amount: data.amount,
      currency: "INR",
      name: "StyleCart",
      description: `Order #${order.id}`,
      prefill: {
        name: order.full_name,
        email: data.email,
        contact: `+91${order.phone}`,
      },
      handler: resolve,
      modal: { ondismiss: () => resolve(null) },
    });
    popup.open();
  });

  if (!payment) return false;
  const response = await api.post(`/orders/${order.id}/verify/`, payment);
  return response.data.is_paid;
}