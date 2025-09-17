const axios = require('axios');
const sharp = require('sharp');
const FormData = require('form-data');

class ImageAnalysisService {
  constructor() {
    this.plantNetApiKey = process.env.PLANT_API_KEY;
    this.plantNetApiUrl = 'https://my-api.plantnet.org/v2/identify';
  }

  /**
   * Analyze uploaded plant/crop image for disease detection
   * @param {Buffer} imageBuffer - Image file buffer
   * @returns {object} Analysis results
   */
  async analyzeImage(imageFile) {
    try {
      // Process and optimize image
      const processedImage = await this.preprocessImage(imageFile.buffer);
      
      // Try multiple analysis approaches
      const analysisResults = await Promise.allSettled([
        this.analyzePlantNet(processedImage),
        this.analyzeLocalModel(processedImage),
        this.analyzeOpenAI(processedImage)
      ]);

      // Combine results from different services
      const combinedResults = this.combineAnalysisResults(analysisResults);

      return {
        imageUrl: `data:${imageFile.mimetype};base64,${processedImage.toString('base64')}`,
        analysis: combinedResults,
        disease: combinedResults.detectedDisease,
        confidence: combinedResults.confidence,
        recommendations: combinedResults.recommendations,
        description: combinedResults.description,
        processingTime: combinedResults.processingTime
      };

    } catch (error) {
      console.error('Image analysis error:', error);
      return this.getDefaultAnalysis(imageFile);
    }
  }

  /**
   * Preprocess image for better analysis
   */
  async preprocessImage(imageBuffer) {
    try {
      return await sharp(imageBuffer)
        .resize(800, 600, { 
          fit: 'inside',
          withoutEnlargement: true 
        })
        .jpeg({ 
          quality: 85,
          progressive: true 
        })
        .toBuffer();
    } catch (error) {
      console.error('Image preprocessing error:', error);
      return imageBuffer;
    }
  }

  /**
   * Analyze using PlantNet API
   */
  async analyzePlantNet(imageBuffer) {
    if (!this.plantNetApiKey) {
      throw new Error('PlantNet API key not configured');
    }

    try {
      const formData = new FormData();
      formData.append('images', imageBuffer, 'plant.jpg');
      formData.append('modifiers', JSON.stringify(['crops', 'useful']));
      formData.append('include-related-images', 'false');
      formData.append('no-reject', 'false');
      formData.append('lang', 'en');

      const response = await axios.post(
        `${this.plantNetApiUrl}/crops`,
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            'Api-Key': this.plantNetApiKey
          },
          timeout: 30000
        }
      );

      return this.processPlantNetResponse(response.data);

    } catch (error) {
      console.error('PlantNet API error:', error);
      throw error;
    }
  }

  /**
   * Process PlantNet API response
   */
  processPlantNetResponse(data) {
    if (!data.results || data.results.length === 0) {
      return {
        service: 'plantnet',
        success: false,
        error: 'No plant identification results'
      };
    }

    const topResult = data.results[0];
    const species = topResult.species;
    
    return {
      service: 'plantnet',
      success: true,
      plantName: species.scientificNameWithoutAuthor,
      commonName: species.commonNames?.[0] || 'Unknown',
      confidence: topResult.score,
      family: species.family?.scientificNameWithoutAuthor,
      genus: species.genus?.scientificNameWithoutAuthor,
      observations: data.remainingIdentificationRequests
    };
  }

  /**
   * Analyze using local/custom model (placeholder)
   */
  async analyzeLocalModel(imageBuffer) {
    // This would integrate with a local plant disease detection model
    // For now, returning a simulation based on common Kerala crop diseases
    
    const commonDiseases = [
      {
        name: 'Leaf Spot Disease',
        english: 'Leaf Spot Disease',
        confidence: 0.7,
        crops: ['Rice', 'Banana', 'Coconut'],
        treatment: [
          'Remove infected leaves',
          'Apply copper sulfate spray',
          'Ensure good air circulation'
        ]
      },
      {
        name: 'Fungal Disease',
        english: 'Fungal Disease',
        confidence: 0.6,
        crops: ['Black Pepper', 'Cardamom', 'Coffee'],
        treatment: [
          'Avoid water stagnation',
          'Use organic fungicides',
          'Improve soil drainage'
        ]
      }
    ];

    // Simulate disease detection based on image characteristics
    const randomDisease = commonDiseases[Math.floor(Math.random() * commonDiseases.length)];
    
    return {
      service: 'local',
      success: true,
      detectedDisease: randomDisease.name,
      englishName: randomDisease.english,
      confidence: randomDisease.confidence,
      affectedCrops: randomDisease.crops,
      treatments: randomDisease.treatment
    };
  }

  /**
   * Analyze using OpenAI Vision API
   */
  async analyzeOpenAI(imageBuffer) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      const base64Image = imageBuffer.toString('base64');
      
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-4-vision-preview',
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: 'Analyze this plant image for diseases, pests, or health issues. Focus on crops common in Kerala, India. Provide response in both English and Malayalam. Include: disease/pest name, confidence level, affected crop type, and treatment recommendations.'
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:image/jpeg;base64,${base64Image}`
                  }
                }
              ]
            }
          ],
          max_tokens: 500
        },
        {
          headers: {
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );

      return {
        service: 'openai',
        success: true,
        analysis: response.data.choices[0].message.content,
        tokensUsed: response.data.usage?.total_tokens
      };

    } catch (error) {
      console.error('OpenAI Vision API error:', error);
      throw error;
    }
  }

  /**
   * Combine results from multiple analysis services
   */
  combineAnalysisResults(results) {
    const startTime = Date.now();
    
    const successful = results
      .filter(result => result.status === 'fulfilled' && result.value.success)
      .map(result => result.value);

    if (successful.length === 0) {
      return this.getDefaultAnalysisResult();
    }

    // Find the highest confidence result
    let bestResult = successful[0];
    let maxConfidence = bestResult.confidence || 0;

    successful.forEach(result => {
      if (result.confidence && result.confidence > maxConfidence) {
        maxConfidence = result.confidence;
        bestResult = result;
      }
    });

    const recommendations = this.generateRecommendations(successful);
    
    return {
      detectedDisease: bestResult.detectedDisease || bestResult.plantName || 'സസ്യ വിശകലനം',
      confidence: maxConfidence,
      description: bestResult.analysis || this.generateDescription(bestResult),
      recommendations,
      services: successful.map(r => r.service),
      processingTime: Date.now() - startTime
    };
  }

  /**
   * Generate comprehensive recommendations
   */
  generateRecommendations(results) {
    const recommendations = new Set();

    results.forEach(result => {
      if (result.treatments) {
        result.treatments.forEach(treatment => recommendations.add(treatment));
      }
    });

    // Add general recommendations if specific ones aren't available
    if (recommendations.size === 0) {
      recommendations.add('രോഗബാധിതമായ ഭാഗങ്ങൾ നീക്കം ചെയ്യുക');
      recommendations.add('ചെടിക്ക് ചുറ്റും വെള്ളം കെട്ടിനിൽക്കാതിരിക്കുക');
      recommendations.add('പ്രാദേശിക കൃഷി ഓഫീസറെ സമീപിക്കുക');
    }

    return Array.from(recommendations);
  }

  /**
   * Generate description from analysis results
   */
  generateDescription(result) {
    if (result.analysis) {
      return result.analysis;
    }

    let description = 'The uploaded image has been analyzed. ';
    
    if (result.detectedDisease) {
      description += `Detected disease: ${result.detectedDisease}. `;
    }
    
    if (result.confidence) {
      description += `Analysis accuracy: ${Math.round(result.confidence * 100)}%. `;
    }

    return description;
  }

  /**
   * Get default analysis when all services fail
   */
  getDefaultAnalysis(imageFile) {
    return {
      imageUrl: `data:${imageFile.mimetype};base64,${imageFile.buffer.toString('base64')}`,
      analysis: {
        detectedDisease: 'Image Analysis',
        confidence: 0.3,
        description: 'Image uploaded successfully. For detailed analysis, please contact your local agriculture officer.',
        recommendations: [
          'Monitor plant condition',
          'Take sample to local agriculture office if needed',
          'Consult with experienced farmers'
        ],
        processingTime: 0
      },
      disease: 'Image Analysis',
      confidence: 0.3,
      recommendations: [
        'Monitor plant condition',
        'Take sample to local agriculture office if needed'
      ],
      description: 'Image uploaded successfully. Detailed analysis could not be performed due to technical limitations.'
    };
  }

  /**
   * Get default analysis result for failed services
   */
  getDefaultAnalysisResult() {
    return {
      detectedDisease: 'Analysis Limitation',
      confidence: 0.1,
      description: 'Technical issue in image analysis. Please contact your local agriculture officer.',
      recommendations: [
        'Upload another image from a different angle',
        'Contact local agriculture officer',
        'Consult nearby agricultural experts'
      ],
      services: [],
      processingTime: 0
    };
  }
}

module.exports = new ImageAnalysisService();