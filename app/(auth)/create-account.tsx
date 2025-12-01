import { Text, View, StyleSheet, TextInput, TouchableOpacity, Dimensions, StatusBar, KeyboardAvoidingView, Platform, ScrollView, Modal } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { useRouter } from 'expo-router';

const { width, height } = Dimensions.get('window');
const isSmallScreen = width < 375;
const isMediumScreen = width >= 375 && width < 414;

export default function CreateAccount() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [location, setLocation] = useState('');
  
  // New fields for remaining steps
  const [interests, setInterests] = useState<string[]>([]);
  const [personality, setPersonality] = useState<string[]>([]);
  const [zodiac, setZodiac] = useState('');
  const [lifestyle, setLifestyle] = useState({
    smoking: '',
    drinking: '',
    fitness: '',
    food: ''
  });
  const [relationshipIntent, setRelationshipIntent] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [aboutMe, setAboutMe] = useState('');
  const [religion, setReligion] = useState('');
  const [education, setEducation] = useState('');
  const [showGender, setShowGender] = useState(true);
  
  const promptQuestions = [
    "I'm looking for...",
    "My ideal Sunday...",
    "I'm weirdly attracted to...",
    "The key to my heart is...",
    "My love language is...",
    "I'm known for...",
    "A fun fact about me...",
    "My guilty pleasure...",
    "I spend too much time...",
    "My simple pleasures...",
  ];
  
  // Profile prompts state
  const [selectedPromptIndex, setSelectedPromptIndex] = useState<number | null>(null);
  const [showPromptsModal, setShowPromptsModal] = useState(false);
  const [showAnswerModal, setShowAnswerModal] = useState(false);
  const [selectedPromptQuestion, setSelectedPromptQuestion] = useState('');
  const [promptAnswer, setPromptAnswer] = useState('');
  const [profilePrompts, setProfilePrompts] = useState<Array<{question: string, answer: string}>>([
    {question: '', answer: ''},
    {question: '', answer: ''},
    {question: '', answer: ''}
  ]);

  const handleNext = () => {
    if (currentStep < 18) {
      setCurrentStep(currentStep + 1);
    } else {
      // Create account
      console.log('Account created!', { 
        name, email, phone, password, 
        dob, gender, location,
        interests, personality, zodiac, lifestyle, relationshipIntent,
        photos, aboutMe, religion, education, showGender
      });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      router.back();
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return name.trim().length > 0;
      case 2:
        return email.trim().length > 0 && email.includes('@');
      case 3:
        return phone.trim().length >= 10;
      case 4:
        return password.trim().length >= 6;
      case 5:
        return password === confirmPassword;
      case 6:
        return dob.trim().length > 0;
      case 7:
        return gender.trim().length > 0;
      case 8:
        return location.trim().length > 0;
      case 9:
        return interests.length >= 3 && interests.length <= 6;
      case 10:
        return personality.length >= 3;
      case 11:
        return zodiac.trim().length > 0;
      case 12:
        return lifestyle.smoking && lifestyle.drinking && lifestyle.fitness && lifestyle.food;
      case 13:
        return relationshipIntent.trim().length > 0;
      case 14:
        return photos.length >= 2;
      case 15:
        return true; // Profile prompts - can skip for now
      case 16:
        return true; // Religion is optional
      case 17:
        return true; // Education is optional
      case 18:
        return true; // Show gender toggle
      default:
        return true;
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <>
            <Text style={styles.emoji}>👋</Text>
            <Text style={styles.title}>What's your name?</Text>
            <Text style={styles.subtitle}>This is how others will see you</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>👤</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                placeholderTextColor="#999"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>
          </>
        );
      case 2:
        return (
          <>
            <Text style={styles.emoji}>📧</Text>
            <Text style={styles.title}>What's your email?</Text>
            <Text style={styles.subtitle}>We'll use this to verify your account</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>✉️</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </>
        );
      case 3:
        return (
          <>
            <Text style={styles.emoji}>📱</Text>
            <Text style={styles.title}>Your phone number?</Text>
            <Text style={styles.subtitle}>We'll send you a verification code</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>📞</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your phone"
                placeholderTextColor="#999"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>
          </>
        );
      case 4:
        return (
          <>
            <Text style={styles.emoji}>🔒</Text>
            <Text style={styles.title}>Create a password</Text>
            <Text style={styles.subtitle}>Make it strong (min. 6 characters)</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>🔐</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter password"
                placeholderTextColor="#999"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>
            {password.length > 0 && password.length < 6 && (
              <Text style={styles.errorText}>Password must be at least 6 characters</Text>
            )}
          </>
        );
      case 5:
        return (
          <>
            <Text style={styles.emoji}>🔐</Text>
            <Text style={styles.title}>Confirm password</Text>
            <Text style={styles.subtitle}>Re-enter your password</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                style={styles.input}
                placeholder="Confirm password"
                placeholderTextColor="#999"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>
            {confirmPassword.length > 0 && password !== confirmPassword && (
              <Text style={styles.errorText}>Passwords don't match</Text>
            )}
          </>
        );
      case 6:
        return (
          <>
            <Text style={styles.emoji}>🎂</Text>
            <Text style={styles.title}>Your birthday?</Text>
            <Text style={styles.subtitle}>Let's celebrate together!</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>📅</Text>
              <TextInput
                style={styles.input}
                placeholder="DD/MM/YYYY"
                placeholderTextColor="#999"
                value={dob}
                onChangeText={setDob}
                keyboardType="numeric"
              />
            </View>
          </>
        );
      case 7:
        return (
          <>
            <Text style={styles.emoji}>⚧️</Text>
            <Text style={styles.title}>Your gender?</Text>
            <Text style={styles.subtitle}>Select your gender identity</Text>
            <View style={styles.genderButtons}>
              {['Man', 'Woman', 'Transgender', 'Other'].map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[
                    styles.genderButton,
                    gender === g && styles.genderButtonActive
                  ]}
                  onPress={() => setGender(g)}
                >
                  <Text style={[
                    styles.genderButtonText,
                    gender === g && styles.genderButtonTextActive
                  ]}>
                    {g}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        );
      case 8:
        return (
          <>
            <Text style={styles.emoji}>📍</Text>
            <Text style={styles.title}>Where are you?</Text>
            <Text style={styles.subtitle}>City, Country</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>🌍</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Mumbai, India"
                placeholderTextColor="#999"
                value={location}
                onChangeText={setLocation}
                autoCapitalize="words"
              />
            </View>
          </>
        );
      case 9:
        const interestOptions = [
          'Travel', 'Photography', 'Music', 'Movies', 'Reading', 'Writing',
          'Cooking', 'Fitness', 'Yoga', 'Dancing', 'Singing', 'Sports',
          'Gaming', 'Art', 'Fashion', 'Food', 'Coffee', 'Wine',
          'Beer', 'Nightlife', 'Festivals', 'Concerts', 'Theater', 'Museums',
          'Nature', 'Hiking', 'Camping', 'Beach', 'Mountains', 'Adventure',
          'Pets', 'Dogs', 'Cats', 'Technology', 'Science', 'Politics',
          'Volunteering', 'Meditation', 'Spirituality', 'Astrology', 'Languages', 'Learning',
          'Business', 'Entrepreneurship', 'Investing', 'Shopping', 'DIY', 'Gardening'
        ];
        return (
          <>
            <Text style={styles.emoji}>❤️</Text>
            <Text style={styles.title}>Your interests?</Text>
            <Text style={styles.subtitle}>Select 3-6 interests that define you</Text>
            <View style={styles.interestsGrid}>
              {interestOptions.map((interest) => (
                <TouchableOpacity
                  key={interest}
                  style={[
                    styles.interestChip,
                    interests.includes(interest) && styles.interestChipActive
                  ]}
                  onPress={() => {
                    if (interests.includes(interest)) {
                      setInterests(interests.filter(i => i !== interest));
                    } else if (interests.length < 6) {
                      setInterests([...interests, interest]);
                    }
                  }}
                >
                  <Text style={[
                    styles.interestText,
                    interests.includes(interest) && styles.interestTextActive
                  ]}>
                    {interest}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.counterText}>{interests.length}/6 selected</Text>
          </>
        );
      case 10:
        const personalityOptions = ['Funny', 'Romantic', 'Loyal', 'Adventurous', 'Introvert', 'Extrovert', 'Ambitious', 'Calm'];
        return (
          <>
            <Text style={styles.emoji}>✨</Text>
            <Text style={styles.title}>Your personality?</Text>
            <Text style={styles.subtitle}>Select at least 3 traits</Text>
            <View style={styles.genderButtons}>
              {personalityOptions.map((trait) => (
                <TouchableOpacity
                  key={trait}
                  style={[
                    styles.genderButton,
                    personality.includes(trait) && styles.genderButtonActive
                  ]}
                  onPress={() => {
                    if (personality.includes(trait)) {
                      setPersonality(personality.filter(p => p !== trait));
                    } else {
                      setPersonality([...personality, trait]);
                    }
                  }}
                >
                  <Text style={[
                    styles.genderButtonText,
                    personality.includes(trait) && styles.genderButtonTextActive
                  ]}>
                    {trait}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        );
      case 11:
        const zodiacSigns = [
          { name: 'Aries', emoji: '♈' }, { name: 'Taurus', emoji: '♉' }, { name: 'Gemini', emoji: '♊' },
          { name: 'Cancer', emoji: '♋' }, { name: 'Leo', emoji: '♌' }, { name: 'Virgo', emoji: '♍' },
          { name: 'Libra', emoji: '♎' }, { name: 'Scorpio', emoji: '♏' }, { name: 'Sagittarius', emoji: '♐' },
          { name: 'Capricorn', emoji: '♑' }, { name: 'Aquarius', emoji: '♒' }, { name: 'Pisces', emoji: '♓' }
        ];
        return (
          <>
            <Text style={styles.emoji}>🔮</Text>
            <Text style={styles.title}>Your zodiac sign?</Text>
            <Text style={styles.subtitle}>What's your star sign?</Text>
            <View style={styles.zodiacGrid}>
              {zodiacSigns.map((sign) => (
                <TouchableOpacity
                  key={sign.name}
                  style={[
                    styles.zodiacButton,
                    zodiac === sign.name && styles.zodiacButtonActive
                  ]}
                  onPress={() => setZodiac(sign.name)}
                >
                  <Text style={styles.zodiacEmoji}>{sign.emoji}</Text>
                  <Text style={[
                    styles.zodiacText,
                    zodiac === sign.name && styles.zodiacTextActive
                  ]}>
                    {sign.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        );
      case 12:
        return (
          <>
            <Text style={styles.emoji}>🌿</Text>
            <Text style={styles.title}>Lifestyle choices</Text>
            <Text style={styles.subtitle}>Tell us about your habits</Text>
            <View style={styles.lifestyleContainer}>
              <View style={styles.lifestyleSection}>
                <Text style={styles.lifestyleLabel}>🚬 Smoking</Text>
                <View style={styles.genderButtons}>
                  {['Never', 'Socially', 'Regularly'].map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.lifestyleButton,
                        lifestyle.smoking === option && styles.genderButtonActive
                      ]}
                      onPress={() => setLifestyle({...lifestyle, smoking: option})}
                    >
                      <Text style={[
                        styles.genderButtonText,
                        lifestyle.smoking === option && styles.genderButtonTextActive
                      ]}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={styles.lifestyleSection}>
                <Text style={styles.lifestyleLabel}>🍷 Drinking</Text>
                <View style={styles.genderButtons}>
                  {['Never', 'Socially', 'Regularly'].map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.lifestyleButton,
                        lifestyle.drinking === option && styles.genderButtonActive
                      ]}
                      onPress={() => setLifestyle({...lifestyle, drinking: option})}
                    >
                      <Text style={[
                        styles.genderButtonText,
                        lifestyle.drinking === option && styles.genderButtonTextActive
                      ]}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={styles.lifestyleSection}>
                <Text style={styles.lifestyleLabel}>💪 Fitness</Text>
                <View style={styles.genderButtons}>
                  {['Active', 'Moderate', 'Inactive'].map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.lifestyleButton,
                        lifestyle.fitness === option && styles.genderButtonActive
                      ]}
                      onPress={() => setLifestyle({...lifestyle, fitness: option})}
                    >
                      <Text style={[
                        styles.genderButtonText,
                        lifestyle.fitness === option && styles.genderButtonTextActive
                      ]}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={styles.lifestyleSection}>
                <Text style={styles.lifestyleLabel}>🍔 Food</Text>
                <View style={styles.genderButtons}>
                  {['Veg', 'Non-Veg', 'Vegan'].map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.lifestyleButton,
                        lifestyle.food === option && styles.genderButtonActive
                      ]}
                      onPress={() => setLifestyle({...lifestyle, food: option})}
                    >
                      <Text style={[
                        styles.genderButtonText,
                        lifestyle.food === option && styles.genderButtonTextActive
                      ]}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </>
        );
      case 13:
        const relationshipOptions = [
          'Long-term relationship', 'Short-term relationship', 'Casual dating', 'Friendship',
          'Marriage', 'Situationship', 'Open relationship', 'Travel buddy',
          'Activity partner', 'New friends', 'Networking', 'Life partner',
          'Not sure yet', 'Just exploring', 'See where it goes', 'Something casual'
        ];
        return (
          <>
            <Text style={styles.emoji}>💕</Text>
            <Text style={styles.title}>Looking for?</Text>
            <Text style={styles.subtitle}>What type of relationship interests you?</Text>
            <View style={styles.genderButtons}>
              {relationshipOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.genderButton,
                    relationshipIntent === option && styles.genderButtonActive
                  ]}
                  onPress={() => setRelationshipIntent(option)}
                >
                  <Text style={[
                    styles.genderButtonText,
                    relationshipIntent === option && styles.genderButtonTextActive
                  ]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        );
      case 14:
        return (
          <>
            <Text style={styles.emoji}>📸</Text>
            <Text style={styles.title}>Add your photos</Text>
            <Text style={styles.subtitle}>Upload at least 2 photos</Text>
            <View style={styles.photosGrid}>
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.photoSlot}
                  onPress={() => {
                    // Image picker functionality would go here
                    // For now, just add placeholder
                    if (photos[index]) {
                      const newPhotos = [...photos];
                      newPhotos[index] = '';
                      setPhotos(newPhotos.filter(p => p));
                    } else {
                      setPhotos([...photos, `photo_${index + 1}`]);
                    }
                  }}
                >
                  {photos[index] ? (
                    <View style={styles.photoPreview}>
                      <Text style={styles.photoNumber}>{index + 1}</Text>
                    </View>
                  ) : (
                    <View style={styles.photoPlaceholder}>
                      <Text style={styles.photoPlus}>+</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.photoHint}>Tap to {photos.length > 0 ? 'add/remove' : 'add'} photos</Text>
          </>
        );
      case 15:
        return (
          <>
            <Text style={styles.emoji}>📝</Text>
            <Text style={styles.title}>Write your profile answers</Text>
            <Text style={styles.subtitle}>Select and answer prompts (max 3)</Text>
            <View style={styles.promptsContainer}>
              {profilePrompts.map((prompt, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.promptBox}
                  onPress={() => {
                    setSelectedPromptIndex(index);
                    if (prompt.question) {
                      setSelectedPromptQuestion(prompt.question);
                      setPromptAnswer(prompt.answer);
                      setShowAnswerModal(true);
                    } else {
                      setShowPromptsModal(true);
                    }
                  }}
                >
                  {prompt.question ? (
                    <View style={styles.promptAnswered}>
                      <Text style={styles.promptQuestionText}>{prompt.question}</Text>
                      <Text style={styles.promptAnswerText}>{prompt.answer}</Text>
                    </View>
                  ) : (
                    <Text style={styles.promptText}>Select a Prompt{'\n'}And write your own answer</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </>
        );
      case 16:
        const religions = ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Jewish', 'Atheist', 'Agnostic', 'Spiritual', 'Other', 'Prefer not to say'];
        return (
          <>
            <Text style={styles.emoji}>🙏</Text>
            <Text style={styles.title}>Religion?</Text>
            <Text style={styles.subtitle}>Optional - Select your religion</Text>
            <View style={styles.genderButtons}>
              {religions.map((rel) => (
                <TouchableOpacity
                  key={rel}
                  style={[
                    styles.genderButton,
                    religion === rel && styles.genderButtonActive
                  ]}
                  onPress={() => setReligion(rel)}
                >
                  <Text style={[
                    styles.genderButtonText,
                    religion === rel && styles.genderButtonTextActive
                  ]}>
                    {rel}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        );
      case 17:
        return (
          <>
            <Text style={styles.emoji}>🎓</Text>
            <Text style={styles.title}>Education?</Text>
            <Text style={styles.subtitle}>What's your education level? (Optional)</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>📚</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Bachelor's Degree"
                placeholderTextColor="#999"
                value={education}
                onChangeText={setEducation}
                autoCapitalize="words"
              />
            </View>
          </>
        );
      case 18:
        return (
          <>
            <Text style={styles.emoji}>👁️</Text>
            <Text style={styles.title}>Privacy settings</Text>
            <Text style={styles.subtitle}>Do you want to show your gender on profile?</Text>
            <TouchableOpacity
              style={styles.toggleContainer}
              onPress={() => setShowGender(!showGender)}
            >
              <View style={styles.toggleRow}>
                <Text style={styles.toggleText}>Show gender on profile</Text>
                <View style={[styles.toggle, showGender && styles.toggleActive]}>
                  <View style={[styles.toggleThumb, showGender && styles.toggleThumbActive]} />
                </View>
              </View>
            </TouchableOpacity>
          </>
        );
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <LinearGradient
        colors={['#FFE5F0', '#FFF0F7', '#FFFFFF']}
        style={styles.gradientBackground}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <View style={styles.content}>
            {/* Progress Indicator */}
            <View style={styles.progressContainer}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((step) => (
                <View
                  key={step}
                  style={[
                    styles.progressDot,
                    step === currentStep && styles.progressActive,
                    step < currentStep && styles.progressCompleted,
                  ]}
                />
              ))}
            </View>

            {/* Scrollable Content with Buttons */}
            <ScrollView 
              style={styles.scrollContainer}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Step Content */}
              <View style={styles.stepContent}>
                {renderStepContent()}
              </View>

              {/* Spacer */}
              <View style={styles.spacer} />

              {/* Next Button */}
              <TouchableOpacity 
                style={[styles.nextButton, !isStepValid() && styles.nextButtonDisabled]}
                onPress={handleNext}
                activeOpacity={0.8}
                disabled={!isStepValid()}
              >
                <LinearGradient
                  colors={isStepValid() ? ['#FF0066', '#FF1A75', '#FF3385'] : ['#CCC', '#CCC']}
                  style={styles.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.nextButtonText}>
                    {currentStep === 18 ? 'Create Account 💖' : 'Next →'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              {/* Skip and Back buttons */}
              <View style={styles.bottomButtons}>
                <TouchableOpacity 
                  style={styles.backLink}
                  onPress={handleBack}
                >
                  <Text style={styles.backLinkText}>← Back</Text>
                </TouchableOpacity>

                {currentStep < 18 && (
                  <TouchableOpacity 
                    style={styles.skipLink}
                    onPress={() => setCurrentStep(currentStep + 1)}
                  >
                    <Text style={styles.skipLinkText}>Skip →</Text>
                  </TouchableOpacity>
                )}
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </LinearGradient>

      {/* Prompts Selection Modal */}
      <Modal
        visible={showPromptsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPromptsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select a Prompt</Text>
              <TouchableOpacity onPress={() => setShowPromptsModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll}>
              {promptQuestions.map((question, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.promptOption}
                  onPress={() => {
                    setSelectedPromptQuestion(question);
                    setPromptAnswer('');
                    setShowPromptsModal(false);
                    setShowAnswerModal(true);
                  }}
                >
                  <Text style={styles.promptOptionText}>{question}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Answer Modal */}
      <Modal
        visible={showAnswerModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAnswerModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedPromptQuestion}</Text>
              <TouchableOpacity onPress={() => setShowAnswerModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.answerInput}
              placeholder="Write your answer..."
              placeholderTextColor="#999"
              value={promptAnswer}
              onChangeText={setPromptAnswer}
              multiline
              maxLength={150}
            />
            <Text style={styles.charCountModal}>{promptAnswer.length}/150</Text>
            <TouchableOpacity
              style={[styles.saveButton, !promptAnswer.trim() && styles.saveButtonDisabled]}
              onPress={() => {
                if (promptAnswer.trim() && selectedPromptIndex !== null) {
                  const newPrompts = [...profilePrompts];
                  newPrompts[selectedPromptIndex] = {
                    question: selectedPromptQuestion,
                    answer: promptAnswer
                  };
                  setProfilePrompts(newPrompts);
                  setShowAnswerModal(false);
                  setPromptAnswer('');
                  setSelectedPromptQuestion('');
                  setSelectedPromptIndex(null);
                }
              }}
              disabled={!promptAnswer.trim()}
            >
              <Text style={styles.saveButtonText}>Save Answer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFE5F0',
  },
  gradientBackground: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: width * 0.064,
    paddingTop: height * 0.08,
    paddingBottom: height * 0.04,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: height * 0.05,
    gap: 10,
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFB3D9',
  },
  progressActive: {
    backgroundColor: '#FF0066',
    width: 30,
    borderRadius: 5,
  },
  progressCompleted: {
    backgroundColor: '#FF3385',
  },
  scrollContainer: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  stepContent: {
    alignItems: 'center',
    width: '100%',
  },
  stepContentScroll: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  emoji: {
    fontSize: isSmallScreen ? 60 : isMediumScreen ? 70 : 80,
    marginBottom: height * 0.02,
  },
  title: {
    fontSize: isSmallScreen ? 28 : isMediumScreen ? 32 : 36,
    fontWeight: '900',
    color: '#FF0066',
    marginBottom: height * 0.01,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: isSmallScreen ? 13 : isMediumScreen ? 14 : 15,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
    marginBottom: height * 0.04,
    paddingHorizontal: width * 0.05,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.02,
    shadowColor: '#FF0066',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 2,
    borderColor: '#FFE5F0',
    width: '100%',
  },
  inputIcon: {
    fontSize: 24,
    marginRight: width * 0.03,
  },
  input: {
    flex: 1,
    fontSize: isSmallScreen ? 16 : isMediumScreen ? 18 : 20,
    color: '#333',
    fontWeight: '600',
  },
  errorText: {
    color: '#FF0066',
    fontSize: 12,
    marginTop: 8,
    fontWeight: '600',
  },
  genderButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
    marginTop: 10,
    width: '100%',
  },
  genderButton: {
    paddingHorizontal: isSmallScreen ? 18 : 24,
    paddingVertical: isSmallScreen ? 12 : 14,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#FFE5F0',
    minWidth: '42%',
    alignItems: 'center',
    shadowColor: '#FF0066',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 6,
  },
  genderButtonActive: {
    backgroundColor: '#FF0066',
    borderColor: '#FF0066',
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  genderButtonText: {
    fontSize: isSmallScreen ? 14 : isMediumScreen ? 15 : 16,
    fontWeight: '700',
    color: '#FF0066',
  },
  genderButtonTextActive: {
    color: '#FFFFFF',
  },
  spacer: {
    flex: 1,
  },
  nextButton: {
    marginBottom: height * 0.02,
    borderRadius: 30,
    shadowColor: '#FF0066',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    overflow: 'hidden',
  },
  nextButtonDisabled: {
    shadowOpacity: 0.1,
  },
  buttonGradient: {
    paddingVertical: isSmallScreen ? 16 : isMediumScreen ? 18 : 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: isSmallScreen ? 17 : isMediumScreen ? 18 : 19,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  bottomButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  backLink: {
    alignItems: 'center',
    paddingVertical: height * 0.015,
    paddingHorizontal: width * 0.02,
  },
  backLinkText: {
    fontSize: isSmallScreen ? 14 : isMediumScreen ? 15 : 16,
    color: '#FF0066',
    fontWeight: '700',
  },
  skipLink: {
    alignItems: 'center',
    paddingVertical: height * 0.015,
    paddingHorizontal: width * 0.02,
  },
  skipLinkText: {
    fontSize: isSmallScreen ? 14 : isMediumScreen ? 15 : 16,
    color: '#999',
    fontWeight: '600',
  },
  // New styles for additional steps
  interestsScroll: {
    maxHeight: height * 0.45,
    width: '100%',
  },
  interestsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: 10,
    paddingBottom: 10,
    width: '100%',
  },
  interestChip: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: '#F5F5F5',
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    marginBottom: 8,
    minWidth: width * 0.26,
  },
  interestChipActive: {
    backgroundColor: '#FFE5F0',
    borderColor: '#FF0066',
  },
  interestText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  interestTextActive: {
    color: '#FF0066',
    fontWeight: '700',
  },
  counterText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 14,
    marginTop: 10,
    fontWeight: '600',
  },
  zodiacScroll: {
    maxHeight: height * 0.45,
    width: '100%',
  },
  zodiacGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    paddingBottom: 10,
    width: '100%',
  },
  zodiacButton: {
    width: width * 0.27,
    paddingVertical: 18,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  zodiacButtonActive: {
    backgroundColor: '#FFE5F0',
    borderColor: '#FF0066',
  },
  zodiacEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  zodiacText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
  },
  zodiacTextActive: {
    color: '#FF0066',
    fontWeight: '700',
  },
  lifestyleContainer: {
    width: '100%',
  },
  lifestyleSection: {
    marginBottom: 24,
  },
  lifestyleLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  lifestyleButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: '#F5F5F5',
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
  },
  photoSlot: {
    width: width * 0.28,
    height: width * 0.28,
    marginBottom: 15,
    borderRadius: 15,
    overflow: 'hidden',
  },
  photoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F5F5F5',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
  },
  photoPlus: {
    fontSize: 36,
    color: '#CCC',
    fontWeight: '300',
  },
  photoPreview: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFE5F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoNumber: {
    fontSize: 24,
    color: '#FF0066',
    fontWeight: '700',
  },
  photoHint: {
    textAlign: 'center',
    color: '#999',
    fontSize: 13,
    marginTop: 10,
  },
  textAreaWrapper: {
    width: '100%',
    position: 'relative',
  },
  textArea: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    fontSize: isSmallScreen ? 15 : 16,
    color: '#333',
    borderWidth: 2,
    borderColor: '#FFB3D9',
    textAlignVertical: 'top',
    minHeight: height * 0.2,
  },
  charCount: {
    position: 'absolute',
    right: 15,
    bottom: 10,
    color: '#999',
    fontSize: 12,
  },
  rangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 15,
  },
  rangeInputGroup: {
    flex: 1,
  },
  rangeLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#666',
    marginBottom: 10,
    textAlign: 'center',
  },
  rangeInput: {
    textAlign: 'center',
  },
  toggleContainer: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: '#FFB3D9',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  toggle: {
    width: 56,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E0E0E0',
    padding: 3,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: '#FF0066',
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  // Profile answers styles (Step 15)
  profileAnswersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 30,
  },
  eyeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeIconText: {
    fontSize: 24,
  },
  progressDotsHorizontal: {
    flexDirection: 'row',
    gap: 8,
  },
  progressDotSmall: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#CCC',
  },
  progressDotSmallActive: {
    backgroundColor: '#000',
  },
  profileTitle: {
    fontSize: isSmallScreen ? 22 : isMediumScreen ? 24 : 26,
    fontWeight: '700',
    color: '#000',
    marginBottom: 30,
    textAlign: 'left',
    width: '100%',
  },
  promptsContainer: {
    width: '100%',
    gap: 20,
  },
  promptBox: {
    width: '100%',
    minHeight: 100,
    borderWidth: 2,
    borderColor: '#CCC',
    borderStyle: 'dashed',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FAFAFA',
  },
  promptText: {
    fontSize: 15,
    color: '#999',
    textAlign: 'center',
    lineHeight: 22,
  },
  arrowButtonContainer: {
    position: 'absolute',
    bottom: 30,
    right: 20,
  },
  arrowButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#8B4789',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  arrowButtonText: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  // Prompt answered styles
  promptAnswered: {
    width: '100%',
  },
  promptQuestionText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FF0066',
    marginBottom: 8,
  },
  promptAnswerText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 25,
    maxHeight: height * 0.8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FF0066',
    flex: 1,
  },
  modalClose: {
    fontSize: 28,
    color: '#999',
    fontWeight: '300',
  },
  modalScroll: {
    maxHeight: height * 0.6,
  },
  promptOption: {
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 15,
    backgroundColor: '#F5F5F5',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  promptOptionText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  answerInput: {
    width: '100%',
    backgroundColor: '#F5F5F5',
    borderRadius: 15,
    padding: 20,
    fontSize: 16,
    color: '#333',
    borderWidth: 2,
    borderColor: '#FFE5F0',
    textAlignVertical: 'top',
    minHeight: 150,
    marginBottom: 10,
  },
  charCountModal: {
    textAlign: 'right',
    color: '#999',
    fontSize: 13,
    marginBottom: 20,
  },
  saveButton: {
    backgroundColor: '#FF0066',
    paddingVertical: 18,
    borderRadius: 25,
    alignItems: 'center',
    shadowColor: '#FF0066',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  saveButtonDisabled: {
    backgroundColor: '#CCC',
    shadowOpacity: 0,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});
