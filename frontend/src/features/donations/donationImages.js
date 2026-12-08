export function getDonationCover(donation) {
  for (const image of donation.images || donation.donation_images || []) {
    const url = typeof image === "string" ? image : image?.url || image?.signedUrl || image?.image_url;
    if (url) return url;
  }
}
