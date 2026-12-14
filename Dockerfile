# Use an official Node.js 18 image as the base image
FROM node:22.17.1

# Set the working directory inside the container
WORKDIR /app

# Copy package.json and yarn.lock to the container
COPY package.json yarn.lock /app/

# Copy the rest of the application code to the container
COPY . /app

# Install app dependencies using Yarn (Yarn is pre-installed in the image)
RUN yarn install

# Build the Next.js app
# RUN yarn build:icons && yarn build
RUN yarn build

# Expose the port that the app will run on
EXPOSE 3000

CMD ["yarn", "start"]