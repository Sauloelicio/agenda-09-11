export const siteContact = {
  whatsapp: {
    // DDI + DDD + número, apenas dígitos (formato exigido pelo wa.me)
    number: '5511989544376',
    display: '+55 11 98954-4376',
    message: 'Olá! Vim pelo site da agenda resolvida e gostaria de falar sobre a agenda online.',
  },
  email: 'fiscalgerencianotas@gmail.com',
} as const;

export const whatsappUrl = `https://wa.me/${siteContact.whatsapp.number}?text=${encodeURIComponent(siteContact.whatsapp.message)}`;
