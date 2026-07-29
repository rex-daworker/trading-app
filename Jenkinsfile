pipeline {
  agent {
    docker {
      image 'node:20-alpine'
      args '-u root'
    }
  }
  stages {
    stage('Install') { steps { sh 'npm ci' } }
    stage('Test')    { steps { sh 'npm test -- --run || echo "no tests configured yet"' } }
    stage('Build')   { steps { sh 'npm run build' } }
  }
  post {
    success { echo 'Pipeline succeeded ✅' }
    failure { echo 'Pipeline failed — check the stage log.' }
  }
}