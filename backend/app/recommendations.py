"""Skincare recommendation data and Pydantic response models.

Product data copied verbatim from the original Colab training script.
Bug fix: acne morning toner keys corrected from '2','3','3' to '1','2','3'.
"""

from typing import Dict, List

from pydantic import BaseModel


# ---------------------------------------------------------------------------
# Pydantic response models
# ---------------------------------------------------------------------------

class ProductOption(BaseModel):
    name: str
    price: str


class RoutineStep(BaseModel):
    step: int
    name: str
    options: List[ProductOption]


class Recommendation(BaseModel):
    description: str
    morning: List[RoutineStep]
    night: List[RoutineStep]
    dos: List[str]
    donts: List[str]


class PredictResponse(BaseModel):
    predicted_class: str
    confidence: float
    probabilities: Dict[str, float]
    recommendation: Recommendation


class ErrorDetail(BaseModel):
    error: str
    code: str


# ---------------------------------------------------------------------------
# Verbatim skincare_data from the original Colab script
# ---------------------------------------------------------------------------

skincare_data = {
    'acne': {
        'description': 'Acne-Prone Skin — Needs oil control, pore cleansing & anti-bacterial care',
        'morning': [
            {
                'step': 1, 'name': 'Cleanser',
                '1': ('Himalaya Purifying Neem Face Wash', '₹100'),
                '2': ('Minimalist Salicylic Acid Face Wash', '₹299'),
                '3': ('Dot & Key Pore Clarifying Cleanser', '₹595'),
            },
            {
                'step': 2, 'name': 'Toner',
                '1': ('Plum Green Tea Alcohol-Free Toner', '₹249'),
                '2': ('Minimalist BHA 1% Toner', '₹349'),
                '3': ('Pilgrim Bha Bha Clarifying Toner', '₹745'),
            },
            {
                'step': 3, 'name': 'Serum',
                '1': ('Mamaearth Niacinamide Serum', '₹249'),
                '2': ('Minimalist Niacinamide 10% + Zinc 1%', '₹349'),
                '3': ('Dot & Key Niacinamide Serum', '₹695'),
            },
            {
                'step': 4, 'name': 'Moisturizer',
                '1': ('Plum Hello Aloe Caring Day Lotion', '₹249'),
                '2': ('Re\'equil Oil Free Moisturizer', '₹495'),
                '3': ('Dot & Key Water Gel Moisturizer', '₹795'),
            },
            {
                'step': 5, 'name': 'Sunscreen',
                '1': ('Lakme Sun Expert SPF 50 Gel', '₹249'),
                '2': ('Re\'equil Sheer Zinc Oxide SPF 50', '₹550'),
                '3': ('Dot & Key Mineral Matte Sunscreen SPF 50', '₹895'),
            },
        ],
        'night': [
            {
                'step': 1, 'name': 'Cleanser',
                '1': ('Himalaya Purifying Neem Face Wash', '₹100'),
                '2': ('MCaffeine Coffee Face Wash', '₹349'),
                '3': ('Kama Ayurveda Sensitive Skin Cleanser', '₹895'),
            },
            {
                'step': 2, 'name': 'Treatment Serum',
                '1': ('Mamaearth Tea Tree Serum', '₹299'),
                '2': ('Minimalist Retinol 0.3% Serum', '₹569'),
                '3': ('Pilgrim Retinol 0.5% Night Serum', '₹999'),
            },
            {
                'step': 3, 'name': 'Moisturizer',
                '1': ('Plum E-Luminence Deep Moisturizing Lotion', '₹349'),
                '2': ('Re\'equil Oil Free Night Moisturizer', '₹495'),
                '3': ('Juicy Chemistry Rosehip Night Cream', '₹999'),
            },
        ],
        'dos': [
            'Wash your face twice a day — not more',
            'Always use non-comedogenic products',
            'Change your pillowcase every 2-3 days',
            'Apply spot treatment only on affected areas',
            'Always wear sunscreen even indoors',
        ],
        'donts': [
            'Do not pop or squeeze pimples',
            'Avoid touching your face frequently',
            'Do not skip moisturizer thinking it causes acne',
            'Avoid heavy, oily, or cream-based products',
            'Do not over-exfoliate — max 1-2 times a week',
        ],
    },

    'dry': {
        'description': 'Dry Skin — Needs deep hydration, moisture lock & gentle care',
        'morning': [
            {
                'step': 1, 'name': 'Cleanser',
                '1': ('Cetaphil Gentle Skin Cleanser', '₹299'),
                '2': ('Plum Grape Seed & Sea Buckthorn Face Wash', '₹279'),
                '3': ('Forest Essentials Delicate Facial Cleanser', '₹1295'),
            },
            {
                'step': 2, 'name': 'Toner',
                '1': ('Wow Skin Science Rose Water Toner', '₹199'),
                '2': ('Plum Grape Seed Glow Toner', '₹279'),
                '3': ('Kama Ayurveda Pure Rose Water', '₹445'),
            },
            {
                'step': 3, 'name': 'Serum',
                '1': ('Mamaearth Hyaluronic Acid Serum', '₹349'),
                '2': ('Minimalist Hyaluronic Acid 2% + PGA 0.2%', '₹399'),
                '3': ('Dot & Key Hyaluronic + Vitamin B5 Serum', '₹795'),
            },
            {
                'step': 4, 'name': 'Moisturizer',
                '1': ('Biotique Bio Coconut Whitening Cream', '₹179'),
                '2': ('Plum Chamomile & White Tea Moisturizer', '₹395'),
                '3': ('Forest Essentials Moisturising Day Cream', '₹1595'),
            },
            {
                'step': 5, 'name': 'Sunscreen',
                '1': ('Lakme Sun Expert SPF 50 Moisturizing Cream', '₹249'),
                '2': ('Neutrogena Ultra Sheer SPF 50+', '₹499'),
                '3': ('Dot & Key Vitamin C + E Sunscreen SPF 50', '₹895'),
            },
        ],
        'night': [
            {
                'step': 1, 'name': 'Cleanser',
                '1': ('Cetaphil Gentle Skin Cleanser', '₹299'),
                '2': ('MCaffeine Milk Coffee Face Wash', '₹349'),
                '3': ('Kama Ayurveda Kumkumadi Brightening Wash', '₹995'),
            },
            {
                'step': 2, 'name': 'Night Serum',
                '1': ('Mamaearth Vitamin C Night Serum', '₹349'),
                '2': ('Minimalist Peptide Serum 10%', '₹599'),
                '3': ('Juicy Chemistry Organic Rosehip Face Oil', '₹1195'),
            },
            {
                'step': 3, 'name': 'Night Cream',
                '1': ('Biotique Bio Seaweed Night Cream', '₹199'),
                '2': ('Plum Bright Years Cell Renew Night Gel', '₹595'),
                '3': ('Forest Essentials Overnight Repair Cream', '₹1895'),
            },
        ],
        'dos': [
            'Use lukewarm water — never hot water on face',
            'Apply moisturizer immediately after washing face',
            'Use a humidifier in your room if possible',
            'Layer products — serum first, then moisturizer',
            'Drink enough water throughout the day',
        ],
        'donts': [
            'Do not use foaming or gel cleansers — they strip moisture',
            'Avoid alcohol-based toners and products',
            'Do not skip moisturizer at any time of day',
            'Avoid long hot showers — they dry out skin',
            'Do not use harsh scrubs or physical exfoliants',
        ],
    },

    'normal': {
        'description': 'Normal Skin — Balanced care for maintenance, protection & natural glow',
        'morning': [
            {
                'step': 1, 'name': 'Cleanser',
                '1': ('Himalaya Refreshing Cleansing Foam', '₹175'),
                '2': ('MCaffeine Coffee Face Wash', '₹349'),
                '3': ('Kama Ayurveda Sensitive Skin Cleanser', '₹895'),
            },
            {
                'step': 2, 'name': 'Toner',
                '1': ('Wow Apple Cider Vinegar Toner', '₹249'),
                '2': ('Plum Green Tea Pore Cleansing Toner', '₹249'),
                '3': ('Pilgrim Sea Buckthorn Glow Toner', '₹699'),
            },
            {
                'step': 3, 'name': 'Serum',
                '1': ('Mamaearth Vitamin C Face Serum', '₹349'),
                '2': ('Minimalist Vitamin C 10% Serum', '₹399'),
                '3': ('Dot & Key Vitamin C + E Radiance Serum', '₹895'),
            },
            {
                'step': 4, 'name': 'Moisturizer',
                '1': ('Garnier Bright Complete Moisturizer', '₹199'),
                '2': ('Plum Hello Aloe Moisturizer', '₹279'),
                '3': ('Forest Essentials Light Hydrating Cream', '₹1295'),
            },
            {
                'step': 5, 'name': 'Sunscreen',
                '1': ('Lakme Sun Expert SPF 50 PA+++', '₹249'),
                '2': ('Re\'equil Ultra Matte SPF 50 PA++++', '₹595'),
                '3': ('Pilgrim Invisible Sunscreen SPF 50 PA++++', '₹799'),
            },
        ],
        'night': [
            {
                'step': 1, 'name': 'Cleanser',
                '1': ('Himalaya Refreshing Cleansing Foam', '₹175'),
                '2': ('Plum Bright Years Wine Cleanser', '₹345'),
                '3': ('Juicy Chemistry Calendula Face Wash', '₹795'),
            },
            {
                'step': 2, 'name': 'Night Serum',
                '1': ('Mamaearth Retinol Night Serum', '₹349'),
                '2': ('Minimalist Retinol 0.3% Serum', '₹569'),
                '3': ('Dot & Key Retinol + Peptide Night Serum', '₹995'),
            },
            {
                'step': 3, 'name': 'Moisturizer',
                '1': ('Cetaphil Moisturizing Cream', '₹349'),
                '2': ('Plum Bright Years Cell Renew Night Gel', '₹595'),
                '3': ('Kama Ayurveda Mango Kokum Butter Cream', '₹1195'),
            },
        ],
        'dos': [
            'Maintain your routine consistently every day',
            'Use Vitamin C serum in the morning for glow',
            'Always remove makeup before sleeping',
            'Use SPF daily even on cloudy days',
            'Exfoliate once a week to maintain glow',
        ],
        'donts': [
            'Do not skip sunscreen thinking skin is normal',
            'Avoid switching products too frequently',
            'Do not sleep with makeup on',
            'Avoid over-washing face — twice a day is enough',
            'Do not ignore early signs of dryness or oiliness',
        ],
    },
}


def get_recommendation(skin_type: str) -> Recommendation:
    """Convert raw skincare_data dict into a Pydantic Recommendation."""
    data = skincare_data[skin_type]

    def convert_steps(steps_raw: list) -> List[RoutineStep]:
        result = []
        for step_raw in steps_raw:
            options = [
                ProductOption(name=step_raw['1'][0], price=step_raw['1'][1]),
                ProductOption(name=step_raw['2'][0], price=step_raw['2'][1]),
                ProductOption(name=step_raw['3'][0], price=step_raw['3'][1]),
            ]
            result.append(RoutineStep(
                step=step_raw['step'],
                name=step_raw['name'],
                options=options,
            ))
        return result

    return Recommendation(
        description=data['description'],
        morning=convert_steps(data['morning']),
        night=convert_steps(data['night']),
        dos=data['dos'],
        donts=data['donts'],
    )
