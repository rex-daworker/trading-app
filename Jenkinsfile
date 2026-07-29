pipeline {
  agent any
  tools { nodejs 'node20' }
  environment { SCANNER_HOME = tool 'sonar-scanner' }
  stages {
    stage('Install') { steps { sh 'npm ci' } }
    stage('Test')    { steps { sh 'npm test -- --run || echo "no tests yet"' } }
    stage('Build')   { steps { sh 'npm run build' } }
    stage('SonarQube analysis') {
      steps {
        withSonarQubeEnv('sonarqube') {
          sh "${SCANNER_HOME}/bin/sonar-scanner -Dsonar.projectKey=trading-app -Dsonar.sources=src"
        }
      }
    }
    stage('Quality Gate') {
      steps {
        timeout(time: 5, unit: 'MINUTES') {
          waitForQualityGate abortPipeline: true
        }
      }
    }
    stage('Dependency audit') {
      steps { sh 'npm audit --audit-level=high || true' }
    }
  }
  post {
    success { echo 'Pipeline succeeded ✅' }
    failure { echo 'Pipeline failed.' }
  }
}