#!/bin/bash
# Automatically select Java 21 LTS installed on this Mac for FoodieGo backend
if [ -d "/Library/Java/JavaVirtualMachines/openjdk-21.jdk/Contents/Home" ]; then
  export JAVA_HOME="/Library/Java/JavaVirtualMachines/openjdk-21.jdk/Contents/Home"
  export PATH="$JAVA_HOME/bin:$PATH"
fi

cd "$(dirname "$0")"
mvn spring-boot:run "$@"
