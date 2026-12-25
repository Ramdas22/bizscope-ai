function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidPhone(value) {
  return /^[+()\d\s-]{7,30}$/.test(value);
}

export async function POST(request) {
  try {
    const form = await request.json();
    const name = typeof form.name === "string" ? form.name.trim() : "";
    const email = typeof form.email === "string" ? form.email.trim() : "";
    const phone = typeof form.phone === "string" ? form.phone.trim() : "";
    const category = typeof form.category === "string" ? form.category.trim() : "";
    const subject = typeof form.subject === "string" ? form.subject.trim() : "";
    const message = typeof form.message === "string" ? form.message.trim() : "";

    if (!name || !email || !category || !subject || !message) {
      return Response.json({ error: "Please complete all contact fields." }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (phone && !isValidPhone(phone)) {
      return Response.json({ error: "Please enter a valid phone number." }, { status: 400 });
    }

    if (name.length > 120 || email.length > 200 || phone.length > 30 || category.length > 80 || subject.length > 180 || message.length > 4000) {
      return Response.json({ error: "Please keep the form entries within the allowed length." }, { status: 400 });
    }

    const formspreeEndpoint = process.env.FORMSPREE_ENDPOINT;

    if (!formspreeEndpoint) {
      return Response.json(
        { error: "The contact form is not configured yet. Please try again after the support endpoint is added." },
        { status: 503 }
      );
    }

    const response = await fetch(formspreeEndpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, phone, category, subject, message }),
    });

    if (!response.ok) {
      console.error("Contact service rejected the message with status:", response.status);
      return Response.json({ error: "We could not send your message right now. Please try again later." }, { status: 502 });
    }

    return Response.json({ message: "Your message has been sent." });
  } catch (error) {
    console.error("Contact form error:", error);
    return Response.json({ error: "We could not send your message right now." }, { status: 500 });
  }
}
