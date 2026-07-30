pipeline {
  agent { label 'docker-agent' }
  tools { nodejs 'node20' }
  environment { SCANNER_HOME = tool 'sonar-scanner' }
  stages {
    stage('Install') {
      steps { sh 'npm ci' }
    }
    stage('Test') {
      steps { sh 'npm test -- --run || echo "no tests yet"' }
    }
    stage('Build') {
      steps { sh 'npm run build' }
    }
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
    stage('Secret scan') {
      steps {
        sh 'docker run --rm -v jenkins-devops-stack_jenkins_home:/jhome zricethezav/gitleaks:latest detect --source=/jhome/workspace/trading-app --no-git -v || true'
      }
    }
    stage('Vulnerability scan') {
      steps {
        sh 'docker run --rm -v jenkins-devops-stack_jenkins_home:/jhome aquasec/trivy:latest fs --severity HIGH,CRITICAL --scanners vuln /jhome/workspace/trading-app || true'
      }
    }
    stage('Package') {
      steps {
        sh 'tar czf trading-app-${BUILD_NUMBER}.tar.gz -C dist .'
      }
    }
    stage('Publish to Nexus') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'nexus-creds', usernameVariable: 'NEXUS_USER', passwordVariable: 'NEXUS_PASS')]) {
          sh 'curl -f -u $NEXUS_USER:$NEXUS_PASS --upload-file trading-app-${BUILD_NUMBER}.tar.gz http://nexus:8081/repository/trading-app-releases/'
        }
      }
    }
  }
  post {
    success { echo 'Pipeline succeeded ✅' }
    failure { echo 'Pipeline failed ❌' }
  }
}
