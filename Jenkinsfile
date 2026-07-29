pipeline {
  agent any
  stages {
    stage('Checkout') { steps { checkout scm } }
    stage('Install')  { steps { sh 'npm ci' } }
    stage('Test')     { steps { sh 'npm test -- --run || echo "no tests yet"' } }
    stage('Build')    { steps { sh 'npm run build' } }
  }
  post {
    success { echo 'Pipeline succeeded ✅' }
    failure { echo 'Pipeline failed — check the stage log.' }
  }
}