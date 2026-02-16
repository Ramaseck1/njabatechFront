// Script de test pour vérifier les endpoints de l'API
const API_BASE = 'https://backendv1-6.onrender.com/api';

console.log('🧪 Test des endpoints de l\'API...');

// Test 1: Endpoint des régions
async function testRegionsEndpoint() {
  console.log('\n📍 Test endpoint des régions...');
  try {
    const response = await fetch(`${API_BASE}/regions`);
    const data = await response.json();
    console.log('✅ Réponse régions:', data);
    console.log('📊 Statut:', response.status);
    console.log('📋 Données:', data.data);
    console.log('🔢 Nombre de régions:', data.data?.length || 0);
  } catch (error) {
    console.error('❌ Erreur régions:', error);
  }
}

// Test 2: Endpoint des adresses
async function testAdressesEndpoint() {
  console.log('\n🏠 Test endpoint des adresses...');
  try {
    const response = await fetch(`${API_BASE}/adresses`);
    const data = await response.json();
    console.log('✅ Réponse adresses:', data);
    console.log('📊 Statut:', response.status);
    console.log('📋 Données:', data.data);
    console.log('🔢 Nombre d\'adresses:', data.data?.length || 0);
  } catch (error) {
    console.error('❌ Erreur adresses:', error);
  }
}

// Test 3: Endpoint des adresses par région (avec un ID de test)
async function testAdressesByRegionEndpoint() {
  console.log('\n🗺️ Test endpoint des adresses par région...');
  try {
    // D'abord récupérer les régions
    const regionsResponse = await fetch(`${API_BASE}/regions`);
    const regionsData = await regionsResponse.json();
    
    if (regionsData.success && regionsData.data && regionsData.data.length > 0) {
      const firstRegionId = regionsData.data[0].id;
      console.log('🔍 Test avec la région ID:', firstRegionId);
      
      const response = await fetch(`${API_BASE}/adresses/region/${firstRegionId}`);
      const data = await response.json();
      console.log('✅ Réponse adresses par région:', data);
      console.log('📊 Statut:', response.status);
      console.log('📋 Données:', data.data);
      console.log('🔢 Nombre d\'adresses pour cette région:', data.data?.length || 0);
    } else {
      console.log('⚠️ Aucune région disponible pour tester les adresses');
    }
  } catch (error) {
    console.error('❌ Erreur adresses par région:', error);
  }
}

// Test 4: Vérification de la structure de l'API
async function testApiStructure() {
  console.log('\n🏗️ Test de la structure de l\'API...');
  try {
    const response = await fetch(`${API_BASE}`);
    const data = await response.text();
    console.log('✅ Réponse racine API:', data.substring(0, 200) + '...');
    console.log('📊 Statut:', response.status);
  } catch (error) {
    console.error('❌ Erreur structure API:', error);
  }
}

// Exécution des tests
async function runAllTests() {
  console.log('🚀 Démarrage des tests...');
  
  await testApiStructure();
  await testRegionsEndpoint();
  await testAdressesEndpoint();
  await testAdressesByRegionEndpoint();
  
  console.log('\n✨ Tests terminés !');
}

// Lancer les tests
runAllTests(); 
 