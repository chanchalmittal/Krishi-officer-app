const express = require('express');
const router = express.Router();
const axios = require('axios');
const multer = require('multer');

const imageAnalysisService = require('../services/imageAnalysisService');
const { validateImageUpload } = require('../middleware/validation');
const { asyncHandler } = require('../utils/asyncHandler');

// Configure multer for image uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

/**
 * @route GET /api/agriculture/crop-info
 * @desc Get crop information and recommendations
 * @access Public
 */
router.get('/crop-info', asyncHandler(async (req, res) => {
  const { crop, location, season } = req.query;

  if (!crop || !location) {
    return res.status(400).json({
      status: 'error',
      message: 'Crop name and location are required'
    });
  }

  try {
    // This would integrate with agricultural databases
    // For now, providing static information for common Kerala crops
    const cropDatabase = {
      'നെല്ല്': {
        name: 'നെല്ല്',
        scientificName: 'Oryza sativa',
        seasons: ['കാർക്കിടകം', 'മുണ്ടകൻ'],
        soilType: 'കളിമണ്ണ്',
        waterRequirement: 'ഉയർന്ന',
        fertilizer: 'NPK 20:10:10',
        commonDiseases: ['ബ്രൗൺ സ്പോട്ട്', 'ബ്ലാസ്റ്റ്', 'ഷീത്ത് ബ്ലൈറ്റ്'],
        harvestTime: '110-130 ദിവസം',
        yield: '4-6 ടൺ/ഹെക്ടർ'
      },
      'തെങ്ങ്': {
        name: 'തെങ്ങ്',
        scientificName: 'Cocos nucifera',
        seasons: ['വർഷം മുഴുവൻ'],
        soilType: 'മണൽ കലർന്ന മണ്ണ്',
        waterRequirement: 'ഇടത്തരം',
        fertilizer: 'NPK 16:16:16',
        commonDiseases: ['റൂട്ട് വിൽറ്റ്', 'ലീഫ് റോട്ട്'],
        harvestTime: '5-6 വർഷം',
        yield: '80-100 തെങ്ങ/വർഷം'
      }
    };

    const cropInfo = cropDatabase[crop] || {
      name: crop,
      message: 'Detailed information not available. Please contact your local agriculture officer.'
    };

    // Add location-specific recommendations
    const locationRecommendations = getLocationSpecificRecommendations(location, crop);

    res.status(200).json({
      status: 'success',
      data: {
        cropInfo,
        locationRecommendations,
        seasonAdvice: getSeasonAdvice(season, crop)
      }
    });

  } catch (error) {
    console.error('Error fetching crop info:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching crop information'
    });
  }
}));

/**
 * @route GET /api/agriculture/weather
 * @desc Get weather data and agricultural advisories
 * @access Public
 */
router.get('/weather', asyncHandler(async (req, res) => {
  const { location } = req.query;

  if (!location) {
    return res.status(400).json({
      status: 'error',
      message: 'Location is required'
    });
  }

  try {
    // In production, integrate with weather APIs like OpenWeatherMap
    const mockWeatherData = {
      location,
      current: {
        temperature: 28,
        humidity: 75,
        rainfall: 5.2,
        windSpeed: 12,
        condition: 'പാർട്ട് ക്ലൗഡി'
      },
      forecast: [
        { day: 'ഇന്ന്', temperature: '24-30°C', rainfall: '2mm', condition: 'മേഘാവൃതം' },
        { day: 'നാളെ', temperature: '23-29°C', rainfall: '8mm', condition: 'ചെറുമഴ' },
        { day: 'നാളെ്യന്ന്', temperature: '25-31°C', rainfall: '0mm', condition: 'വെയിൽ' }
      ],
      advisory: [
        'നെല്ല് വിളകളിൽ ഇന്നത്തെ മഴയുടെ പ്രയോജനം എടുക്കുക',
        'ഇലപ്പുഴു ആക്രമണത്തിന് സാധ്യത. നിരീക്ഷിക്കുക',
        'വെള്ളം കെട്ടി നിൽക്കാതിരിക്കാൻ ഡ്രെയിനേജ് ക്രമീകരിക്കുക'
      ]
    };

    res.status(200).json({
      status: 'success',
      data: { weather: mockWeatherData }
    });

  } catch (error) {
    console.error('Error fetching weather data:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching weather information'
    });
  }
}));

/**
 * @route GET /api/agriculture/market-prices
 * @desc Get current market prices for crops
 * @access Public
 */
router.get('/market-prices', asyncHandler(async (req, res) => {
  const { crops, location } = req.query;

  if (!crops) {
    return res.status(400).json({
      status: 'error',
      message: 'Crops list is required'
    });
  }

  try {
    const cropsList = crops.split(',');
    
    // Mock market prices (in production, integrate with commodity market APIs)
    const marketPrices = {
      'നെല്ല്': { price: 2650, unit: 'ക്വിന്റൽ', change: '+2%', market: 'പാലക്കാട്' },
      'തെങ്ങ്': { price: 25, unit: 'തെങ്ങ', change: '-1%', market: 'കൊച്ചി' },
      'കുരുമുളക്': { price: 420, unit: 'കിലോ', change: '+5%', market: 'കോട്ടയം' },
      'ഏലക്ക': { price: 1200, unit: 'കിലോ', change: '+3%', market: 'ഇടുക്കി' },
      'വാഴ': { price: 35, unit: 'കിലോ', change: '0%', market: 'തൃശ്ശൂർ' }
    };

    const prices = cropsList.map(crop => ({
      crop: crop.trim(),
      priceInfo: marketPrices[crop.trim()] || {
        price: 'N/A',
        unit: '',
        change: '',
        market: location,
        message: 'Price information not available'
      }
    }));

    res.status(200).json({
      status: 'success',
      data: {
        prices,
        lastUpdated: new Date(),
        location
      }
    });

  } catch (error) {
    console.error('Error fetching market prices:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching market prices'
    });
  }
}));

/**
 * @route GET /api/agriculture/subsidies
 * @desc Get available government subsidies and schemes
 * @access Public
 */
router.get('/subsidies', asyncHandler(async (req, res) => {
  const { location, cropType } = req.query;

  try {
    // Mock subsidy data (in production, integrate with government databases)
    const subsidies = [
      {
        name: 'PM-KISAN',
        english: 'PM Farmer Scheme',
        amount: '₹6000/year',
        eligibility: 'All farmers',
        application: 'pmkisan.gov.in',
        status: 'Active'
      },
      {
        name: 'Kerala Agricultural Insurance',
        english: 'Crop Insurance',
        amount: '90% of crop value',
        eligibility: 'All registered farmers',
        application: 'Agriculture Office',
        status: 'Active'
      },
      {
        name: 'Organic Farming Subsidy',
        english: 'Organic Agriculture Promotion',
        amount: '₹25000/hectare',
        eligibility: 'Organic farming certification',
        application: 'Spice Board',
        status: 'Active'
      },
      {
        name: 'Women Farmer Scheme',
        english: 'Women Agricultural Groups',
        amount: '₹15000/group',
        eligibility: 'Women farmer groups',
        application: 'Kudumbashree',
        status: 'Active'
      }
    ];

    res.status(200).json({
      status: 'success',
      data: {
        subsidies,
        location,
        totalSchemes: subsidies.length,
        contact: {
          phone: '1800-180-1551',
          email: 'kisan@gov.in',
          office: `District Agriculture Office, ${location}`
        }
      }
    });

  } catch (error) {
    console.error('Error fetching subsidy info:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching subsidy information'
    });
  }
}));

/**
 * @route POST /api/agriculture/disease-detection
 * @desc Analyze plant image for disease detection
 * @access Public
 */
router.post('/disease-detection', upload.single('image'), validateImageUpload, asyncHandler(async (req, res) => {
  try {
    const analysisResult = await imageAnalysisService.analyzeImage(req.file);

    res.status(200).json({
      status: 'success',
      data: { analysis: analysisResult }
    });

  } catch (error) {
    console.error('Error in disease detection:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error analyzing plant image',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
}));

// Helper functions

function getLocationSpecificRecommendations(location, crop) {
  const recommendations = {
    കോട്ടയം: {
      'നെല്ല്': ['കളിമണ്ണിൽ നന്നായി വളരും', 'ഡ്രെയിനേജ് പ്രത്യേകം ശ്രദ്ധിക്കുക'],
      'കുരുമുളക്': ['ഈ പ്രദേശത്തിന് ഏറ്റവും അനുയോജ്യം', 'ജൈവ രീതിയിൽ കൃഷി ചെയ്യുക']
    },
    ഇടുക്കി: {
      'ഏലക്ക': ['ഉയർന്ന പ്രദേശത്തിന് അനുയോജ്യം', 'ഷേഡ് ക്രോപ്പിംഗ് പരിഗണിക്കുക'],
      'കാപ്പി': ['ചരിവുകളിൽ കൃഷി ചെയ്യുക', 'മണ്ണൊലിപ്പ് തടയാൻ ടെറസിംഗ് ചെയ്യുക']
    }
  };

  return recommendations[location]?.[crop] || ['പ്രാദേശിക കൃഷി ഓഫീസറുമായി കൂടിയാലോചിക്കുക'];
}

function getSeasonAdvice(season, crop) {
  const seasonAdvice = {
    വിരിപ്പ്: {
      'നെല്ല്': 'ഈ സമയത്ത് വിതയ്ക്കാൻ പാടില്ല',
      'തെങ്ങ്': 'വെള്ളം ധാരാളം നൽകുക'
    },
    കാർക്കിടകം: {
      'നെല്ല്': 'വിതയ്ക്കാൻ ഏറ്റവും നല്ല സമയം',
      'വാഴ': 'മഴക്കാലത്ത് നടാൻ നല്ലത്'
    },
    മുണ്ടകൻ: {
      'നെല്ല്': 'രണ്ടാം വിള കൃഷി ചെയ്യാം',
      'പച്ചക്കറികൾ': 'ഏറ്റവും നല്ല സമയം'
    }
  };

  return seasonAdvice[season]?.[crop] || 'സീസൺ അനുസരിച്ച് കൃഷി ആസൂത്രണം ചെയ്യുക';
}

module.exports = router;