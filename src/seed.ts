import { db, collection, getDocs, addDoc, setDoc, doc, Timestamp, handleFirestoreError, OperationType } from './firebase';
import { Seller, Complaint } from './types';

const SAMPLE_SELLERS: Omit<Seller, 'id'>[] = [
  {
    name: "NovaCart Official",
    platform_type: "Instagram",
    platform_id: "@novacart_off",
    trust_score: 85,
    risk_level: "Safe",
    items_sold: ["Gadgets", "Accessories"],
    isVerified: true,
    average_rating: 4.2,
    rating_count: 15
  },
  {
    name: "UrbanVault Store",
    platform_type: "Facebook",
    platform_id: "urbanvault.fb",
    trust_score: 45,
    risk_level: "Warning",
    items_sold: ["Streetwear", "Shoes"],
    isVerified: false,
    average_rating: 3.1,
    rating_count: 8
  },
  {
    name: "CryptoTrend Market",
    platform_type: "Telegram",
    platform_id: "t.me/cryptotrend_mkt",
    trust_score: 15,
    risk_level: "High Risk",
    items_sold: ["Crypto Signals", "Investment"],
    isVerified: false,
    average_rating: 1.5,
    rating_count: 24
  },
  {
    name: "EliteWear Hub",
    platform_type: "Instagram",
    platform_id: "@elitewear_hub",
    trust_score: 92,
    risk_level: "Safe",
    items_sold: ["Premium Clothing"],
    isVerified: true,
    average_rating: 4.8,
    rating_count: 32
  },
  {
    name: "PrimeDeals Zone",
    platform_type: "WhatsApp",
    platform_id: "+1234567890",
    trust_score: 30,
    risk_level: "High Risk",
    items_sold: ["Flash Sales", "Electronics"],
    isVerified: false,
    average_rating: 2.0,
    rating_count: 12
  },
  {
    name: "SecureBuy Global",
    platform_type: "Other",
    platform_id: "securebuy.global",
    trust_score: 78,
    risk_level: "Safe",
    items_sold: ["Household Items"],
    isVerified: true,
    average_rating: 4.0,
    rating_count: 10
  },
  {
    name: "NextGen Gadgets",
    platform_type: "Instagram",
    platform_id: "@nextgen_gadgets",
    trust_score: 55,
    risk_level: "Warning",
    items_sold: ["Smartphones", "Laptops"],
    isVerified: false,
    average_rating: 3.5,
    rating_count: 5
  },
  {
    name: "LuxCart Studio",
    platform_type: "Facebook",
    platform_id: "luxcart.studio",
    trust_score: 88,
    risk_level: "Safe",
    items_sold: ["Luxury Watches"],
    isVerified: true,
    average_rating: 4.6,
    rating_count: 18
  },
  {
    name: "TradeSphere Hub",
    platform_type: "Telegram",
    platform_id: "t.me/tradesphere",
    trust_score: 20,
    risk_level: "High Risk",
    items_sold: ["Trading Bots"],
    isVerified: false,
    average_rating: 1.8,
    rating_count: 40
  },
  {
    name: "InstaBazaar Pro",
    platform_type: "Instagram",
    platform_id: "@instabazaar_pro",
    trust_score: 65,
    risk_level: "Warning",
    items_sold: ["Home Decor"],
    isVerified: false,
    average_rating: 3.7,
    rating_count: 9
  }
];

export async function seedDatabase() {
  try {
    const sellersSnapshot = await getDocs(collection(db, 'sellers'));
    if (sellersSnapshot.empty) {
      console.log("Seeding database with sample sellers...");
      for (const sellerData of SAMPLE_SELLERS) {
        try {
          const sellerRef = await addDoc(collection(db, 'sellers'), {
            ...sellerData,
            created_at: Timestamp.now()
          });
          
          // Add a sample complaint for some sellers
          if (sellerData.trust_score < 50) {
            await addDoc(collection(db, 'complaints'), {
              seller_id: sellerRef.id,
              user_id: "system_seeder",
              platform_type: sellerData.platform_type,
              category: "Non-delivery",
              description: "Paid for an item but never received it. Seller stopped responding.",
              proof_urls: [],
              status: "Approved",
              created_at: Timestamp.now()
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, 'sellers/complaints');
        }
      }
      console.log("Seeding complete.");
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'sellers');
  }
}
