// Bangladesh Administrative Geography Data (Divisions & Districts) & BD Phone Validator

export const BD_DIVISIONS = [
  'Dhaka',
  'Chittagong',
  'Rajshahi',
  'Khulna',
  'Barisal',
  'Sylhet',
  'Rangpur',
  'Mymensingh',
] as const;

export const BD_DISTRICTS: Record<string, string[]> = {
  Dhaka: ['Dhaka', 'Gazipur', 'Narayanganj', 'Tangail', 'Manikganj', 'Munshiganj', 'Narsingdi', 'Faridpur'],
  Chittagong: ['Chittagong', 'Cox\'s Bazar', 'Comilla', 'Feni', 'Noakhali', 'Brahmanbaria', 'Rangamati', 'Bandarban'],
  Rajshahi: ['Rajshahi', 'Bogra', 'Pabna', 'Natore', 'Naogaon', 'Sirajganj', 'Joypurhat'],
  Khulna: ['Khulna', 'Jessore', 'Kushtia', 'Satkhira', 'Bagerhat', 'Jhenaidah', 'Chuadanga'],
  Barisal: ['Barisal', 'Bhola', 'Patuakhali', 'Barguna', 'Jhalokati', 'Pirojpur'],
  Sylhet: ['Sylhet', 'Moulvibazar', 'Habiganj', 'Sunamganj'],
  Rangpur: ['Rangpur', 'Dinajpur', 'Kurigram', 'Gaibandha', 'Nilphamari', 'Panchagarh', 'Thakurgaon'],
  Mymensingh: ['Mymensingh', 'Jamalpur', 'Netrokona', 'Sherpur'],
};

export const BD_UPAZILAS: Record<string, string[]> = {
  Dhaka: ['Dhanmondi', 'Gulshan', 'Banani', 'Uttara', 'Mirpur', 'Mohammadpur', 'Badda', 'Motijheel', 'Savar', 'Keraniganj'],
  Chittagong: ['Kotwali', 'Panchlaish', 'Double Mooring', 'Halishahar', 'Agrabad', 'Hathazari'],
  Sylhet: ['Sylhet Sadar', 'Beanibazar', 'Golapganj', 'Sreemangal'],
  Bogra: ['Bogra Sadar', 'Sherpur', 'Shajahanpur'],
  Rajshahi: ['Boalia', 'Rajpara', 'Motihar', 'Paba'],
  Khulna: ['Khulna Sadar', 'Sonadanga', 'Daulatpur'],
};

/**
 * Validates and formats Bangladesh phone numbers.
 * Valid formats: 01712345678, +8801712345678, 8801712345678
 */
export function validateBDPhone(phone: string): { isValid: boolean; formatted: string; message?: string } {
  const digits = phone.replace(/[^0-9]/g, '');

  if (digits.length === 11 && digits.startsWith('01')) {
    const operatorDigit = digits.charAt(2);
    if (['3', '4', '5', '6', '7', '8', '9'].includes(operatorDigit)) {
      return { isValid: true, formatted: `+88${digits}` };
    }
  } else if (digits.length === 13 && digits.startsWith('8801')) {
    const operatorDigit = digits.charAt(4);
    if (['3', '4', '5', '6', '7', '8', '9'].includes(operatorDigit)) {
      return { isValid: true, formatted: `+${digits}` };
    }
  }

  return {
    isValid: false,
    formatted: phone,
    message: 'Please enter a valid 11-digit Bangladesh phone number (e.g., 01712345678 or +8801712345678)',
  };
}
