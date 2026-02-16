import { Injectable } from '@angular/core';

export interface Country {
  name: string;
  code: string;
  phoneCode: string;
  flag: string;
  format?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CountryService {

  private countries: Country[] = [
    { name: 'Sénégal', code: 'SN', phoneCode: '+221', flag: '🇸🇳', format: 'XX XXX XX XX' },
    { name: 'France', code: 'FR', phoneCode: '+33', flag: '🇫🇷', format: 'X XX XX XX XX' },
    { name: 'États-Unis', code: 'US', phoneCode: '+1', flag: '🇺🇸', format: '(XXX) XXX-XXXX' },
    { name: 'Canada', code: 'CA', phoneCode: '+1', flag: '🇨🇦', format: '(XXX) XXX-XXXX' },
    { name: 'Belgique', code: 'BE', phoneCode: '+32', flag: '🇧🇪', format: 'XXX XX XX XX' },
    { name: 'Suisse', code: 'CH', phoneCode: '+41', flag: '🇨🇭', format: 'XX XXX XX XX' },
    { name: 'Allemagne', code: 'DE', phoneCode: '+49', flag: '🇩🇪', format: 'XXX XXXXXXX' },
    { name: 'Espagne', code: 'ES', phoneCode: '+34', flag: '🇪🇸', format: 'XXX XXX XXX' },
    { name: 'Italie', code: 'IT', phoneCode: '+39', flag: '🇮🇹', format: 'XXX XXX XXXX' },
    { name: 'Pays-Bas', code: 'NL', phoneCode: '+31', flag: '🇳🇱', format: 'X XXX XXX XXX' },
    { name: 'Royaume-Uni', code: 'GB', phoneCode: '+44', flag: '🇬🇧', format: 'XXXX XXXXXX' },
    { name: 'Mali', code: 'ML', phoneCode: '+223', flag: '🇲🇱', format: 'XX XX XX XX' },
    { name: 'Burkina Faso', code: 'BF', phoneCode: '+226', flag: '🇧🇫', format: 'XX XX XX XX' },
    { name: 'Côte d\'Ivoire', code: 'CI', phoneCode: '+225', flag: '🇨🇮', format: 'XX XX XX XX' },
    { name: 'Guinée', code: 'GN', phoneCode: '+224', flag: '🇬🇳', format: 'XX XXX XXX' },
    { name: 'Gambie', code: 'GM', phoneCode: '+220', flag: '🇬🇲', format: 'XXX XXXX' },
    { name: 'Guinée-Bissau', code: 'GW', phoneCode: '+245', flag: '🇬🇼', format: 'XXX XXX' },
    { name: 'Cap-Vert', code: 'CV', phoneCode: '+238', flag: '🇨🇻', format: 'XXX XXXX' },
    { name: 'Mauritanie', code: 'MR', phoneCode: '+222', flag: '🇲🇷', format: 'XX XX XX XX' },
    { name: 'Maroc', code: 'MA', phoneCode: '+212', flag: '🇲🇦', format: 'X XX XX XX XX' },
    { name: 'Algérie', code: 'DZ', phoneCode: '+213', flag: '🇩🇿', format: 'X XX XX XX XX' },
    { name: 'Tunisie', code: 'TN', phoneCode: '+216', flag: '🇹🇳', format: 'XX XXX XXX' },
    { name: 'Libye', code: 'LY', phoneCode: '+218', flag: '🇱🇾', format: 'XX XXX XXXX' },
    { name: 'Égypte', code: 'EG', phoneCode: '+20', flag: '🇪🇬', format: 'XX XXXX XXXX' },
    { name: 'Nigeria', code: 'NG', phoneCode: '+234', flag: '🇳🇬', format: 'XXX XXX XXXX' },
    { name: 'Ghana', code: 'GH', phoneCode: '+233', flag: '🇬🇭', format: 'XX XXX XXXX' },
    { name: 'Cameroun', code: 'CM', phoneCode: '+237', flag: '🇨🇲', format: 'XXX XXX XXX' },
    { name: 'Tchad', code: 'TD', phoneCode: '+235', flag: '🇹🇩', format: 'XX XX XX XX' },
    { name: 'Niger', code: 'NE', phoneCode: '+227', flag: '🇳🇪', format: 'XX XX XX XX' },
    { name: 'Togo', code: 'TG', phoneCode: '+228', flag: '🇹🇬', format: 'XX XX XX XX' },
    { name: 'Bénin', code: 'BJ', phoneCode: '+229', flag: '🇧🇯', format: 'XX XX XX XX' },
    { name: 'Congo', code: 'CG', phoneCode: '+242', flag: '🇨🇬', format: 'XX XXX XXX' },
    { name: 'République démocratique du Congo', code: 'CD', phoneCode: '+243', flag: '🇨🇩', format: 'XXX XXX XXX' },
    { name: 'Gabon', code: 'GA', phoneCode: '+241', flag: '🇬🇦', format: 'XX XX XX XX' },
    { name: 'République centrafricaine', code: 'CF', phoneCode: '+236', flag: '🇨🇫', format: 'XX XX XX XX' },
    { name: 'Soudan', code: 'SD', phoneCode: '+249', flag: '🇸🇩', format: 'XX XXX XXXX' },
    { name: 'Éthiopie', code: 'ET', phoneCode: '+251', flag: '🇪🇹', format: 'XX XXX XXXX' },
    { name: 'Kenya', code: 'KE', phoneCode: '+254', flag: '🇰🇪', format: 'XXX XXX XXX' },
    { name: 'Tanzanie', code: 'TZ', phoneCode: '+255', flag: '🇹🇿', format: 'XXX XXX XXX' },
    { name: 'Ouganda', code: 'UG', phoneCode: '+256', flag: '🇺🇬', format: 'XXX XXX XXX' },
    { name: 'Rwanda', code: 'RW', phoneCode: '+250', flag: '🇷🇼', format: 'XXX XXX XXX' },
    { name: 'Burundi', code: 'BI', phoneCode: '+257', flag: '🇧🇮', format: 'XX XXX XXX' },
    { name: 'Somalie', code: 'SO', phoneCode: '+252', flag: '🇸🇴', format: 'XX XXX XXX' },
    { name: 'Djibouti', code: 'DJ', phoneCode: '+253', flag: '🇩🇯', format: 'XX XX XX XX' },
    { name: 'Comores', code: 'KM', phoneCode: '+269', flag: '🇰🇲', format: 'XXX XXXX' },
    { name: 'Seychelles', code: 'SC', phoneCode: '+248', flag: '🇸🇨', format: 'X XXX XXX' },
    { name: 'Maurice', code: 'MU', phoneCode: '+230', flag: '🇲🇺', format: 'XXX XXXX' },
    { name: 'Madagascar', code: 'MG', phoneCode: '+261', flag: '🇲🇬', format: 'XX XX XXX XX' },
    { name: 'Mozambique', code: 'MZ', phoneCode: '+258', flag: '🇲🇿', format: 'XX XXX XXX' },
    { name: 'Zimbabwe', code: 'ZW', phoneCode: '+263', flag: '🇿🇼', format: 'X XXX XXX' },
    { name: 'Zambie', code: 'ZM', phoneCode: '+260', flag: '🇿🇲', format: 'XX XXX XXXX' },
    { name: 'Malawi', code: 'MW', phoneCode: '+265', flag: '🇲🇼', format: 'X XXX XXX' },
    { name: 'Botswana', code: 'BW', phoneCode: '+267', flag: '🇧🇼', format: 'XX XXX XXX' },
    { name: 'Namibie', code: 'NA', phoneCode: '+264', flag: '🇳🇦', format: 'XX XXX XXXX' },
    { name: 'Afrique du Sud', code: 'ZA', phoneCode: '+27', flag: '🇿🇦', format: 'XX XXX XXXX' },
    { name: 'Lesotho', code: 'LS', phoneCode: '+266', flag: '🇱🇸', format: 'XX XXX XXX' },
    { name: 'Eswatini', code: 'SZ', phoneCode: '+268', flag: '🇸🇿', format: 'XX XXX XXX' },
    { name: 'Angola', code: 'AO', phoneCode: '+244', flag: '🇦🇴', format: 'XXX XXX XXX' },
    { name: 'Guinée équatoriale', code: 'GQ', phoneCode: '+240', flag: '🇬🇶', format: 'XXX XXX XXX' },
    { name: 'São Tomé-et-Principe', code: 'ST', phoneCode: '+239', flag: '🇸🇹', format: 'XXX XXXX' },
    { name: 'Côte d\'Ivoire', code: 'CI', phoneCode: '+225', flag: '🇨🇮', format: 'XX XX XX XX' }
  ];

  constructor() { }

  /**
   * Obtient tous les pays
   */
  getCountries(): Country[] {
    return this.countries;
  }

  /**
   * Obtient un pays par son code
   */
  getCountryByCode(code: string): Country | undefined {
    return this.countries.find(country => country.code === code);
  }

  /**
   * Obtient un pays par son code téléphonique
   */
  getCountryByPhoneCode(phoneCode: string): Country | undefined {
    return this.countries.find(country => country.phoneCode === phoneCode);
  }

  /**
   * Recherche des pays par nom
   */
  searchCountries(query: string): Country[] {
    const lowerQuery = query.toLowerCase();
    return this.countries.filter(country => 
      country.name.toLowerCase().includes(lowerQuery) ||
      country.code.toLowerCase().includes(lowerQuery) ||
      country.phoneCode.includes(query)
    );
  }

  /**
   * Obtient les pays les plus populaires (en haut de la liste)
   */
  getPopularCountries(): Country[] {
    const popularCodes = ['SN', 'FR', 'US', 'CA', 'BE', 'CH', 'DE', 'ES', 'IT', 'NL', 'GB'];
    const popular = popularCodes.map(code => this.getCountryByCode(code)).filter(Boolean) as Country[];
    const others = this.countries.filter(country => !popularCodes.includes(country.code));
    return [...popular, ...others];
  }

  /**
   * Formate un numéro de téléphone selon le pays
   */
  formatPhoneNumber(phoneNumber: string, country: Country): string {
    if (!country.format || !phoneNumber) return phoneNumber;

    // Supprimer tous les caractères non numériques
    const digits = phoneNumber.replace(/\D/g, '');
    
    // Appliquer le format
    let formatted = country.format;
    let digitIndex = 0;

    for (let i = 0; i < formatted.length && digitIndex < digits.length; i++) {
      if (formatted[i] === 'X') {
        formatted = formatted.substring(0, i) + digits[digitIndex] + formatted.substring(i + 1);
        digitIndex++;
      }
    }

    // Supprimer les X restants
    formatted = formatted.replace(/X/g, '');

    return country.phoneCode + ' ' + formatted;
  }

  /**
   * Valide un numéro de téléphone pour un pays donné
   */
  validatePhoneNumber(phoneNumber: string, country: Country): boolean {
    // Supprimer le code pays et les espaces
    const cleanNumber = phoneNumber.replace(country.phoneCode, '').replace(/\s/g, '');
    
    // Vérifier que ce ne sont que des chiffres
    if (!/^\d+$/.test(cleanNumber)) return false;

    // Vérifier la longueur minimale (généralement 7-15 chiffres)
    if (cleanNumber.length < 7 || cleanNumber.length > 15) return false;

    return true;
  }

  /**
   * Obtient le pays par défaut (Sénégal)
   */
  getDefaultCountry(): Country {
    return this.getCountryByCode('SN') || this.countries[0];
  }
} 