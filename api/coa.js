// api/coa.js — Direct vector PDF endpoint for 365 Spicery Certificates of Analysis
import PDFDocument from 'pdfkit';
import { SPICERY_PRODUCTS } from '../js/products-data.js';
import { generateDefaultSpecs } from '../js/default-specs.js';

const SIG_PATHS = [
  {
    color: '#1A2B5C',
    d: 'M 35.1,15.9 L 35.0,16.2 L 34.9,16.5 L 34.8,16.9 L 34.8,17.4 L 34.8,17.9 L 34.8,18.4 L 34.7,19.0 L 34.7,19.5 L 34.5,20.1 L 34.3,20.7 L 34.2,21.4 L 34.1,22.0 L 34.0,22.7 L 33.9,23.3 L 33.9,24.0 L 33.8,24.7 L 33.7,25.4 L 33.6,26.1 L 33.4,26.8 L 33.2,27.5 L 33.0,28.1 L 32.9,28.8 L 32.8,29.4 L 32.7,30.1 L 32.6,30.9 L 32.5,31.6 L 32.3,32.4 L 32.1,33.1 L 31.8,33.9 L 31.6,34.6 L 31.3,35.4 L 31.1,36.2 L 31.0,37.0 L 30.9,37.8 L 30.7,38.6 L 30.6,39.3 L 30.3,40.1 L 30.1,40.8 L 29.8,41.5 L 29.6,42.2 L 29.4,42.8 L 29.2,43.5 L 29.1,44.1 L 29.0,44.7 L 28.9,45.3 L 28.8,45.9 L 28.6,46.4 L 28.4,46.9 L 28.3,47.4 L 28.1,47.9 L 28.0,48.4 L 27.9,48.9 L 27.8,49.4 L 27.8,49.8 L 27.7,50.3 L 27.6,50.7 L 27.5,51.0 L 27.3,51.4 L 27.1,51.7 L 27.0,52.0 L 26.9,52.3 L 26.8,52.6 L 26.8,52.9 L 26.7,53.1 L 26.6,53.4 L 26.5,53.5 L 26.3,53.7 L 26.1,53.7 L 25.9,53.8 L 25.8,53.9 L 25.6,54.0 L 25.4,54.2 L 25.2,54.4 L 25.0,54.5 L 24.8,54.6 L 24.6,54.6 L 24.3,54.5 L 24.1,54.4 L 23.9,54.3 L 23.7,54.3 L 23.5,54.3 L 23.3,54.2 L 23.1,54.2 L 22.9,54.2 L 22.8,54.1 L 22.7,53.9 L 22.6,53.8 L 22.6,53.6 L 22.6,53.4 L 22.5,53.2 L 22.3,53.0 L 22.2,52.8 L 22.0,52.5 L 21.9,52.2 L 21.8,51.8 L 21.8,51.4 L 21.8,51.0 L 21.8,50.6 L 21.8,50.2 L 21.7,49.8 L 21.6,49.5 L 21.6,49.1 L 21.6,48.7 L 21.6,48.3 L 21.7,47.9 L 21.9,47.6 L 22.0,47.3 L 22.2,47.0 L 22.4,46.8 L 22.6,46.5 L 22.7,46.2 L 23.0,45.9 L 23.4,45.6 L 23.8,45.3 L 24.4,45.0 L 25.0,44.8 L 25.6,44.6 L 26.2,44.4 L 26.9,44.1 L 27.5,43.8 L 28.2,43.5 L 28.8,43.2 L 29.5,42.9 L 30.1,42.7 L 30.8,42.5 L 31.4,42.4 L 32.0,42.3 L 32.6,42.1 L 33.1,42.0 L 33.5,41.7 L 33.8,41.5 L 34.1,41.4 L 33.8,40.5 L 33.5,40.7 L 33.2,40.8 L 32.7,41.0 L 32.3,41.2 L 31.7,41.3 L 31.1,41.5 L 30.5,41.6 L 29.8,41.8 L 29.2,42.0 L 28.5,42.2 L 27.8,42.5 L 27.1,42.8 L 26.5,43.0 L 25.8,43.3 L 25.1,43.5 L 24.5,43.8 L 23.9,44.0 L 23.3,44.3 L 22.8,44.6 L 22.3,44.9 L 21.9,45.2 L 21.5,45.6 L 21.2,45.9 L 21.0,46.3 L 20.7,46.7 L 20.5,47.1 L 20.3,47.6 L 20.2,48.0 L 20.2,48.5 L 20.2,49.0 L 20.2,49.5 L 20.2,49.9 L 20.3,50.4 L 20.3,50.8 L 20.4,51.3 L 20.4,51.7 L 20.5,52.1 L 20.6,52.5 L 20.7,52.9 L 20.9,53.2 L 21.0,53.5 L 21.2,53.8 L 21.3,54.1 L 21.5,54.3 L 21.6,54.6 L 21.8,54.8 L 22.0,55.0 L 22.3,55.2 L 22.5,55.3 L 22.8,55.4 L 23.1,55.4 L 23.4,55.5 L 23.7,55.5 L 24.0,55.6 L 24.3,55.6 L 24.6,55.7 L 24.9,55.7 L 25.2,55.7 L 25.5,55.6 L 25.8,55.5 L 26.1,55.4 L 26.4,55.2 L 26.7,55.1 L 27.1,55.0 L 27.4,54.8 L 27.6,54.6 L 27.9,54.3 L 28.1,54.0 L 28.3,53.7 L 28.4,53.4 L 28.6,53.1 L 28.7,52.7 L 28.9,52.4 L 29.1,52.0 L 29.3,51.6 L 29.4,51.2 L 29.5,50.8 L 29.7,50.3 L 29.7,49.9 L 29.8,49.4 L 30.0,48.9 L 30.1,48.4 L 30.3,47.9 L 30.4,47.4 L 30.6,46.9 L 30.8,46.4 L 30.9,45.9 L 31.0,45.3 L 31.2,44.7 L 31.3,44.1 L 31.5,43.4 L 31.7,42.7 L 31.9,42.0 L 32.1,41.3 L 32.3,40.6 L 32.5,39.9 L 32.7,39.1 L 32.9,38.3 L 33.1,37.5 L 33.2,36.7 L 33.4,35.9 L 33.6,35.1 L 33.9,34.4 L 34.1,33.6 L 34.3,32.8 L 34.5,32.1 L 34.6,31.3 L 34.7,30.6 L 34.8,29.9 L 35.0,29.2 L 35.1,28.5 L 35.3,27.8 L 35.4,27.2 L 35.6,26.5 L 35.7,25.8 L 35.8,25.1 L 35.9,24.4 L 35.9,23.7 L 36.0,23.0 L 36.1,22.3 L 36.2,21.6 L 36.3,21.0 L 36.4,20.4 L 36.5,19.8 L 36.6,19.2 L 36.6,18.7 L 36.7,18.1 L 36.7,17.7 L 36.7,17.2 L 36.8,16.8 L 36.8,16.4 L 36.9,16.1 Z'
  },
  {
    color: '#1D3064',
    d: 'M 19.3,25.4 L 19.7,25.2 L 20.2,25.0 L 20.6,24.6 L 21.0,24.2 L 21.5,23.7 L 21.9,23.2 L 22.5,22.7 L 23.0,22.2 L 23.7,21.7 L 24.4,21.3 L 25.0,20.8 L 25.7,20.3 L 26.4,19.7 L 27.1,19.1 L 27.8,18.5 L 28.5,18.0 L 29.2,17.5 L 30.0,17.1 L 30.8,16.7 L 31.7,16.4 L 32.5,16.1 L 33.3,15.8 L 34.1,15.5 L 35.0,15.1 L 35.9,14.8 L 36.9,14.5 L 37.9,14.2 L 39.0,14.0 L 40.1,13.9 L 41.2,13.8 L 42.3,13.6 L 43.5,13.4 L 44.6,13.2 L 45.7,13.0 L 46.8,12.8 L 48.0,12.7 L 49.1,12.6 L 50.2,12.6 L 51.2,12.6 L 52.3,12.7 L 53.2,12.7 L 54.2,12.7 L 55.1,12.7 L 55.9,12.7 L 56.8,12.7 L 57.6,12.8 L 58.4,12.9 L 59.2,13.1 L 60.0,13.4 L 60.8,13.6 L 61.5,13.8 L 62.3,14.0 L 63.0,14.2 L 63.7,14.4 L 64.4,14.6 L 65.1,14.9 L 65.7,15.2 L 66.2,15.6 L 66.7,16.0 L 67.1,16.4 L 67.6,16.7 L 68.0,17.0 L 68.4,17.3 L 68.7,17.7 L 69.0,18.0 L 69.2,18.4 L 69.3,18.8 L 69.3,19.2 L 69.4,19.7 L 69.4,20.2 L 69.4,20.7 L 69.5,21.3 L 69.5,21.9 L 69.5,22.5 L 69.4,23.1 L 69.2,23.8 L 69.0,24.4 L 68.7,25.0 L 68.4,25.7 L 68.2,26.4 L 67.9,27.0 L 67.6,27.7 L 67.4,28.4 L 67.0,29.1 L 66.7,29.7 L 66.2,30.3 L 65.7,30.8 L 65.2,31.4 L 64.7,31.9 L 64.2,32.4 L 63.7,33.0 L 63.2,33.6 L 62.6,34.2 L 61.9,34.8 L 61.2,35.4 L 60.4,35.9 L 59.6,36.4 L 58.7,36.8 L 57.9,37.3 L 57.1,37.9 L 56.3,38.4 L 55.4,39.0 L 54.6,39.5 L 53.8,40.0 L 52.9,40.5 L 52.0,40.8 L 51.1,41.2 L 50.3,41.5 L 49.5,41.9 L 48.7,42.3 L 47.9,42.7 L 47.2,43.1 L 46.3,43.4 L 45.5,43.7 L 44.6,44.0 L 43.7,44.1 L 42.8,44.3 L 41.9,44.5 L 41.1,44.7 L 40.2,45.0 L 39.3,45.3 L 38.5,45.5 L 37.6,45.7 L 36.8,45.8 L 35.9,45.9 L 35.1,46.0 L 34.4,46.0 L 33.6,46.1 L 32.9,46.2 L 32.2,46.3 L 31.6,46.5 L 31.0,46.6 L 30.4,46.7 L 29.9,46.7 L 29.4,46.6 L 28.9,46.5 L 28.4,46.3 L 28.0,46.3 L 27.6,46.2 L 27.1,46.2 L 26.7,46.1 L 26.4,46.0 L 26.0,45.9 L 25.7,45.8 L 25.4,45.6 L 25.1,45.4 L 24.9,45.2 L 24.6,45.1 L 24.3,45.0 L 24.0,45.0 L 23.7,44.9 L 23.5,44.9 L 23.3,44.8 L 23.1,44.7 L 22.9,45.4 L 23.0,45.5 L 23.2,45.6 L 23.4,45.6 L 23.7,45.7 L 23.9,45.8 L 24.2,45.9 L 24.4,46.0 L 24.7,46.2 L 25.0,46.4 L 25.3,46.6 L 25.7,46.7 L 26.1,46.9 L 26.5,47.0 L 26.9,47.1 L 27.3,47.2 L 27.8,47.2 L 28.3,47.3 L 28.8,47.4 L 29.3,47.5 L 29.9,47.6 L 30.4,47.6 L 31.0,47.5 L 31.7,47.5 L 32.3,47.4 L 33.0,47.3 L 33.7,47.2 L 34.5,47.1 L 35.3,47.1 L 36.1,47.0 L 37.0,46.9 L 37.8,46.8 L 38.7,46.6 L 39.6,46.4 L 40.4,46.2 L 41.3,46.0 L 42.2,45.8 L 43.1,45.6 L 44.1,45.4 L 45.0,45.2 L 45.9,44.9 L 46.7,44.6 L 47.6,44.3 L 48.4,44.0 L 49.3,43.6 L 50.1,43.2 L 50.9,42.9 L 51.8,42.5 L 52.7,42.1 L 53.5,41.7 L 54.4,41.3 L 55.3,40.8 L 56.2,40.3 L 57.0,39.8 L 57.9,39.3 L 58.8,38.7 L 59.6,38.2 L 60.5,37.7 L 61.3,37.2 L 62.1,36.7 L 62.9,36.1 L 63.6,35.5 L 64.3,34.9 L 64.9,34.3 L 65.5,33.7 L 66.1,33.1 L 66.7,32.6 L 67.2,32.0 L 67.7,31.4 L 68.2,30.7 L 68.6,30.1 L 69.0,29.3 L 69.4,28.6 L 69.7,27.9 L 70.0,27.2 L 70.3,26.4 L 70.6,25.7 L 70.9,25.0 L 71.2,24.3 L 71.3,23.5 L 71.5,22.8 L 71.6,22.1 L 71.6,21.4 L 71.6,20.7 L 71.5,20.0 L 71.5,19.4 L 71.4,18.7 L 71.2,18.1 L 71.0,17.5 L 70.6,17.0 L 70.2,16.5 L 69.8,16.0 L 69.3,15.6 L 68.8,15.2 L 68.2,14.9 L 67.6,14.5 L 67.0,14.1 L 66.4,13.7 L 65.7,13.4 L 65.0,13.1 L 64.3,12.9 L 63.5,12.7 L 62.7,12.5 L 61.9,12.3 L 61.1,12.1 L 60.3,11.9 L 59.5,11.7 L 58.6,11.5 L 57.8,11.4 L 56.9,11.3 L 56.1,11.3 L 55.2,11.3 L 54.2,11.3 L 53.3,11.3 L 52.2,11.3 L 51.2,11.3 L 50.1,11.3 L 49.0,11.3 L 47.9,11.4 L 46.7,11.5 L 45.6,11.7 L 44.4,11.9 L 43.3,12.0 L 42.1,12.2 L 41.0,12.4 L 39.8,12.5 L 38.7,12.7 L 37.6,12.9 L 36.6,13.2 L 35.6,13.5 L 34.6,13.8 L 33.7,14.1 L 32.8,14.4 L 31.9,14.7 L 31.0,15.1 L 30.2,15.4 L 29.3,15.9 L 28.5,16.3 L 27.7,16.9 L 27.0,17.4 L 26.3,18.0 L 25.6,18.6 L 24.9,19.2 L 24.2,19.7 L 23.5,20.2 L 22.8,20.8 L 22.2,21.3 L 21.6,21.8 L 21.1,22.3 L 20.6,22.8 L 20.2,23.3 L 19.8,23.7 L 19.4,24.0 L 19.0,24.3 L 18.7,24.6 Z'
  },
  {
    color: '#1B2D60',
    d: 'M 50.2,42.4 L 50.5,42.3 L 51.0,42.2 L 51.5,42.0 L 52.0,41.8 L 52.5,41.5 L 53.1,41.2 L 53.8,41.0 L 54.5,40.8 L 55.2,40.6 L 56.0,40.4 L 56.8,40.2 L 57.6,40.0 L 58.4,39.6 L 59.1,39.2 L 59.9,38.8 L 60.7,38.4 L 61.5,37.9 L 62.3,37.5 L 63.1,37.1 L 64.0,36.6 L 64.7,36.1 L 65.5,35.6 L 66.2,34.9 L 66.9,34.2 L 67.6,33.3 L 68.3,32.5 L 69.1,31.6 L 69.9,30.8 L 70.7,29.9 L 71.5,29.0 L 72.3,28.0 L 73.1,27.1 L 73.8,26.0 L 74.5,25.0 L 75.2,24.0 L 75.9,23.0 L 76.6,22.0 L 77.3,21.1 L 78.0,20.3 L 78.7,19.4 L 79.3,18.6 L 79.8,17.9 L 80.2,17.1 L 80.6,16.4 L 81.0,15.8 L 81.4,15.2 L 81.8,14.7 L 82.2,14.2 L 82.5,13.7 L 82.9,13.2 L 83.2,12.8 L 83.4,12.3 L 83.5,11.9 L 83.7,11.4 L 83.8,11.0 L 84.0,10.7 L 84.1,10.3 L 84.3,10.0 L 84.5,9.7 L 84.6,9.5 L 84.7,9.2 L 84.7,8.9 L 84.7,8.6 L 84.6,8.4 L 84.6,8.1 L 84.5,7.9 L 84.5,7.6 L 84.5,7.4 L 84.3,7.1 L 84.1,6.9 L 83.9,6.8 L 83.6,6.7 L 83.3,6.7 L 83.0,6.7 L 82.7,6.7 L 82.5,6.6 L 82.2,6.6 L 81.8,6.5 L 81.5,6.5 L 81.1,6.6 L 80.8,6.7 L 80.5,6.9 L 80.1,7.1 L 79.8,7.4 L 79.5,7.6 L 79.1,7.9 L 78.7,8.2 L 78.4,8.5 L 78.0,8.9 L 77.7,9.4 L 77.4,9.9 L 77.1,10.5 L 76.9,11.1 L 76.5,11.7 L 76.2,12.4 L 75.8,13.0 L 75.4,13.7 L 74.9,14.4 L 74.6,15.2 L 74.2,15.9 L 73.9,16.7 L 73.6,17.6 L 73.3,18.4 L 73.0,19.2 L 72.7,19.9 L 72.3,20.7 L 71.9,21.4 L 71.6,22.2 L 71.3,22.9 L 71.0,23.7 L 70.8,24.4 L 70.7,25.2 L 70.4,26.0 L 70.2,26.8 L 69.9,27.6 L 69.6,28.4 L 69.3,29.2 L 69.0,30.1 L 68.8,30.9 L 68.6,31.7 L 68.5,32.6 L 68.4,33.4 L 68.2,34.2 L 68.0,35.0 L 67.8,35.7 L 67.6,36.4 L 67.4,37.1 L 67.2,37.7 L 67.1,38.3 L 67.1,38.9 L 67.1,39.4 L 67.1,39.9 L 67.1,40.3 L 67.1,40.7 L 67.0,41.1 L 67.0,41.4 L 66.9,41.7 L 67.0,42.0 L 67.1,42.3 L 67.3,42.5 L 67.6,42.7 L 67.8,42.9 L 68.0,43.0 L 68.3,43.1 L 68.5,43.2 L 68.7,43.2 L 69.0,43.3 L 69.2,43.2 L 69.4,43.1 L 69.6,43.0 L 69.7,42.8 L 69.9,42.6 L 70.1,42.5 L 70.3,42.4 L 70.6,42.3 L 70.9,42.1 L 71.2,41.9 L 71.4,41.6 L 71.6,41.2 L 71.8,40.8 L 72.0,40.4 L 72.3,40.0 L 72.6,39.6 L 72.9,39.2 L 73.3,38.8 L 73.6,38.4 L 73.9,38.0 L 74.2,37.5 L 74.4,37.1 L 74.7,36.6 L 74.9,36.1 L 75.2,35.7 L 75.6,35.4 L 75.9,35.1 L 76.2,34.8 L 76.6,34.5 L 76.9,34.2 L 77.1,33.9 L 77.4,33.5 L 77.7,33.1 L 78.0,32.8 L 78.4,32.5 L 78.8,32.2 L 79.2,31.9 L 79.6,31.6 L 79.9,31.4 L 80.3,31.1 L 80.6,30.7 L 80.8,30.4 L 81.1,30.2 L 81.4,29.9 L 81.7,29.8 L 82.0,29.7 L 82.2,29.7 L 82.4,29.7 L 82.6,29.6 L 82.7,29.7 L 82.7,29.7 L 82.7,29.7 L 82.8,29.7 L 82.9,29.9 L 82.9,30.1 L 82.9,30.5 L 82.9,30.8 L 83.0,31.2 L 83.0,31.6 L 83.1,32.1 L 83.3,32.6 L 83.4,33.1 L 83.5,33.6 L 83.5,34.1 L 83.5,34.7 L 83.5,35.2 L 83.5,35.7 L 83.5,36.2 L 83.6,36.7 L 83.7,37.2 L 83.9,37.6 L 84.1,38.0 L 84.3,38.3 L 84.4,38.6 L 84.5,38.9 L 84.6,39.2 L 84.8,39.5 L 84.9,39.8 L 85.1,40.0 L 85.4,40.2 L 85.6,40.4 L 85.9,40.5 L 86.1,40.7 L 86.3,40.9 L 86.5,41.1 L 86.7,41.3 L 86.9,41.5 L 87.2,41.6 L 87.4,41.6 L 87.7,41.6 L 88.0,41.5 L 88.3,41.5 L 88.6,41.5 L 88.8,41.5 L 89.1,41.5 L 89.5,41.5 L 89.8,41.4 L 90.1,41.2 L 90.4,41.0 L 90.7,40.7 L 91.0,40.4 L 91.3,40.1 L 91.7,39.9 L 92.1,39.6 L 92.5,39.4 L 92.9,39.1 L 93.2,38.8 L 93.5,38.4 L 93.8,38.0 L 94.1,37.6 L 94.4,37.2 L 94.8,36.9 L 95.1,36.6 L 95.5,36.3 L 95.9,36.1 L 96.2,35.8 L 96.5,35.5 L 96.8,35.2 L 97.0,34.9 L 97.3,34.5 L 97.6,34.2 L 97.9,33.9 L 98.2,33.6 L 98.5,33.3 L 98.9,33.0 L 99.2,32.7 L 99.4,32.4 L 99.7,32.0 L 99.9,31.7 L 100.1,31.4 L 100.4,31.1 L 100.6,30.8 L 100.9,30.6 L 101.2,30.4 L 101.5,30.3 L 101.7,30.1 L 101.9,29.9 L 102.1,29.7 L 102.3,29.6 L 102.5,29.4 L 102.7,29.3 L 102.9,29.3 L 103.2,29.2 L 103.4,29.3 L 103.6,29.2 L 103.8,29.2 L 104.0,29.1 L 104.2,29.1 L 104.5,29.0 L 104.7,29.0 L 104.9,29.1 L 105.1,29.2 L 105.2,29.3 L 105.4,29.5 L 105.5,29.6 L 105.7,29.7 L 105.9,29.8 L 106.1,29.8 L 106.3,30.0 L 106.4,30.1 L 106.5,30.3 L 106.6,30.6 L 106.6,30.8 L 106.6,31.1 L 106.7,31.5 L 106.8,31.8 L 107.0,32.2 L 107.1,32.6 L 107.2,33.1 L 107.3,33.6 L 107.3,34.1 L 107.2,34.6 L 107.2,35.1 L 107.2,35.6 L 107.3,36.1 L 107.4,36.6 L 107.6,37.0 L 107.7,37.5 L 107.8,37.9 L 107.9,38.3 L 108.0,38.7 L 108.1,39.1 L 108.3,39.5 L 108.5,39.8 L 108.7,40.0 L 109.0,40.2 L 109.3,40.3 L 109.6,40.4 L 109.8,40.5 L 110.1,40.6 L 110.3,40.8 L 110.5,40.9 L 110.8,41.0 L 111.1,41.1 L 111.4,41.1 L 111.6,41.0 L 111.9,40.9 L 112.2,40.8 L 112.5,40.8 L 112.7,40.8 L 113.0,40.8 L 113.3,40.8 L 113.6,40.8 L 113.9,40.7 L 114.2,40.5 L 114.5,40.3 L 114.8,40.1 L 115.1,39.9 L 115.4,39.6 L 115.8,39.5 L 116.2,39.3 L 116.6,39.0 L 117.0,38.8 L 117.3,38.4 L 117.6,38.1 L 117.9,37.7 L 118.2,37.3 L 118.6,37.0 L 118.9,36.7 L 119.3,36.4 L 119.7,36.1 L 120.1,35.9 L 120.4,35.6 L 120.6,35.3 L 120.9,34.9 L 121.1,34.6 L 121.3,34.3 L 121.6,34.1 L 121.9,33.9 L 122.2,33.7 L 122.5,33.4 L 122.8,33.2 L 123.0,32.9 L 123.1,32.5 L 123.3,32.2 L 123.4,31.9 L 123.6,31.6 L 123.8,31.4 L 124.0,31.2 L 124.2,31.1 L 124.4,30.9 L 124.5,30.8 L 124.6,30.7 L 124.7,30.6 L 124.7,30.5 L 124.6,30.3 L 124.7,30.3 L 124.6,30.4 L 124.5,30.5 L 124.5,30.6 L 124.4,30.7 L 124.5,30.9 L 124.6,31.2 L 124.7,31.5 L 124.8,31.9 L 125.0,32.3 L 125.0,32.8 L 125.0,33.3 L 125.0,33.8 L 125.0,34.3 L 125.0,34.9 L 125.1,35.4 L 125.2,36.0 L 125.3,36.5 L 125.5,37.0 L 125.6,37.5 L 125.7,37.9 L 125.8,38.4 L 125.9,38.8 L 126.0,39.2 L 126.3,39.6 L 126.6,39.8 L 126.9,40.0 L 127.3,40.1 L 127.6,40.2 L 127.9,40.3 L 128.2,40.4 L 128.5,40.5 L 128.8,40.6 L 129.1,40.7 L 129.4,40.7 L 129.8,40.6 L 130.1,40.5 L 130.4,40.4 L 130.7,40.3 L 131.1,40.2 L 131.4,40.2 L 131.7,40.2 L 132.1,40.1 L 132.4,40.0 L 132.7,39.9 L 133.0,39.7 L 133.3,39.4 L 133.6,39.2 L 133.9,38.9 L 134.2,38.6 L 134.5,38.3 L 134.9,38.0 L 135.3,37.6 L 135.6,37.2 L 135.9,36.8 L 136.1,36.3 L 136.4,35.8 L 136.6,35.3 L 136.9,34.9 L 137.2,34.5 L 137.5,34.2 L 137.8,33.8 L 138.1,33.5 L 138.4,33.3 L 138.6,33.0 L 138.7,32.8 L 138.8,32.6 L 138.9,32.4 L 139.0,32.4 L 139.0,32.5 L 139.0,32.6 L 139.0,32.8 L 139.0,32.9 L 139.1,33.1 L 139.2,33.4 L 139.4,33.7 L 139.6,34.1 L 139.7,34.5 L 139.8,34.9 L 139.8,35.3 L 139.9,35.8 L 139.9,36.3 L 140.0,36.7 L 140.1,37.2 L 140.3,37.6 L 140.5,38.0 L 140.7,38.4 L 140.9,38.7 L 141.1,39.0 L 141.3,39.4 L 141.6,39.6 L 141.9,39.8 L 142.2,39.9 L 142.6,39.9 L 142.9,39.8 L 143.2,39.7 L 143.5,39.7 L 143.8,39.6 L 144.1,39.6 L 144.4,39.6 L 144.7,39.6 L 145.1,39.5 L 145.4,39.4 L 145.7,39.2 L 145.9,39.0 L 146.2,38.7 L 146.5,38.5 L 146.8,38.3 L 147.1,38.2 L 147.5,38.1 L 147.8,37.9 L 148.1,37.7 L 148.4,37.5 L 148.7,37.2 L 148.9,36.8 L 149.2,36.5 L 149.5,36.1 L 149.8,35.7 L 150.2,35.3 L 150.5,34.9 L 150.9,34.5 L 151.2,34.1 L 151.4,33.6 L 151.7,33.2 L 151.9,32.7 L 152.1,32.3 L 152.4,31.9 L 152.7,31.6 L 153.0,31.3 L 153.3,31.1 L 153.5,30.9 L 153.7,30.8 L 153.8,30.7 L 153.8,30.5 L 153.9,30.5 L 153.9,30.5 L 154.0,30.7 L 154.1,30.9 L 154.1,31.2 L 154.2,31.6 L 154.3,32.0 L 154.5,32.5 L 154.7,33.0 L 154.9,33.5 L 155.1,34.1 L 155.2,34.7 L 155.4,35.3 L 155.4,35.9 L 155.5,36.5 L 155.7,37.0 L 155.8,37.6 L 156.1,38.1 L 156.4,38.5 L 156.7,38.9 L 157.1,39.2 L 157.5,39.4 L 157.9,39.6 L 158.3,39.6 L 158.7,39.7 L 159.1,39.6 L 159.4,39.5 L 159.7,39.2 L 160.0,38.9 L 160.2,38.6 L 160.4,38.3 L 160.7,38.0 L 161.0,37.6 L 161.4,37.3 L 161.7,37.0 L 162.1,36.6 L 162.4,36.2 L 162.7,35.7 L 163.1,35.2 L 163.5,34.7 L 163.9,34.2 L 164.4,33.8 L 165.0,33.4 L 165.7,33.0 L 166.4,32.6 L 167.1,32.1 L 167.9,31.5 L 168.7,30.9 L 169.6,30.3 L 170.5,29.6 L 171.6,29.0 L 172.6,28.3 L 173.8,27.7 L 174.9,27.1 L 176.1,26.5 L 177.2,25.8 L 178.4,25.0 L 179.5,24.3 L 180.6,23.6 L 181.8,22.9 L 182.9,22.3 L 184.1,21.7 L 185.2,21.2 L 186.3,20.8 L 187.3,20.3 L 188.3,19.8 L 189.2,19.4 L 190.0,19.0 L 191.0,18.6 L 191.9,18.2 L 192.9,18.0 L 193.9,17.8 L 194.9,17.6 L 196.0,17.4 L 196.9,17.2 L 197.9,17.0 L 198.8,16.7 L 199.7,16.5 L 200.6,16.3 L 201.4,16.2 L 202.2,16.2 L 203.0,16.2 L 203.6,16.2 L 204.2,16.2 L 204.7,16.2 L 205.2,16.2 L 205.5,16.1 L 205.8,16.1 L 205.9,16.2 L 205.9,16.2 L 205.8,16.3 L 205.7,16.3 L 205.6,16.3 L 205.5,16.4 L 205.4,16.6 L 205.3,16.9 L 205.1,17.2 L 204.8,17.5 L 204.4,17.8 L 203.9,18.1 L 203.3,18.3 L 202.7,18.6 L 202.0,18.9 L 201.3,19.3 L 200.4,19.7 L 199.6,20.2 L 198.6,20.7 L 197.6,21.2 L 196.4,21.7 L 195.2,22.2 L 193.9,22.6 L 192.4,23.1 L 190.8,23.6 L 189.2,24.3 L 187.4,25.0 L 185.6,25.7 L 183.7,26.5 L 181.7,27.3 L 179.6,28.0 L 177.4,28.7 L 175.1,29.5 L 172.8,30.2 L 170.5,31.0 L 168.1,31.8 L 165.7,32.6 L 163.2,33.5 L 160.8,34.3 L 158.3,35.1 L 155.8,35.8 L 153.3,36.5 L 150.8,37.1 L 148.3,37.7 L 145.8,38.3 L 143.4,38.9 L 140.8,39.6 L 138.2,40.3 L 135.6,40.9 L 132.9,41.4 L 130.2,42.0 L 127.4,42.4 L 124.6,42.9 L 121.8,43.3 L 119.0,43.9 L 116.1,44.4 L 113.3,45.0 L 110.5,45.5 L 107.7,46.0 L 104.8,46.5 L 102.0,46.9 L 99.2,47.2 L 96.5,47.6 L 93.8,48.0 L 91.1,48.5 L 88.5,48.9 L 85.9,49.4 L 83.4,49.9 L 80.8,50.3 L 78.1,50.7 L 75.5,51.0 L 72.8,51.4 L 70.1,51.7 L 67.5,52.1 L 64.8,52.5 L 62.2,52.9 L 59.6,53.3 L 57.1,53.7 L 54.6,54.1 L 52.1,54.4 L 49.7,54.6 L 47.4,54.8 L 45.2,55.1 L 43.0,55.4 L 41.0,55.7 L 39.0,56.0 L 37.2,56.3 L 35.5,56.6 L 34.0,56.7 L 32.5,56.9 L 31.2,56.9 L 30.0,57.0 L 28.9,57.1 L 27.9,57.2 L 27.0,57.4 L 26.2,57.5 L 25.5,57.7 L 24.9,57.7 L 24.3,57.7 L 23.7,57.7 L 23.3,57.6 L 22.8,57.6 L 22.5,57.6 L 22.1,57.6 L 21.8,57.7 L 21.5,57.8 L 21.2,57.9 L 20.9,57.9 L 20.6,57.8 L 20.3,57.8 L 20.0,57.7 L 20.0,58.1 L 20.3,58.2 L 20.6,58.2 L 20.9,58.2 L 21.2,58.2 L 21.5,58.2 L 21.8,58.2 L 22.1,58.2 L 22.5,58.1 L 22.9,58.2 L 23.3,58.2 L 23.8,58.2 L 24.3,58.2 L 24.9,58.2 L 25.5,58.2 L 26.3,58.1 L 27.1,58.0 L 28.0,57.9 L 29.0,57.8 L 30.1,57.7 L 31.3,57.7 L 32.6,57.6 L 34.1,57.4 L 35.6,57.2 L 37.3,57.0 L 39.1,56.8 L 41.1,56.5 L 43.1,56.3 L 45.3,56.0 L 47.5,55.8 L 49.8,55.5 L 52.2,55.3 L 54.7,55.0 L 57.2,54.7 L 59.8,54.3 L 62.3,54.0 L 65.0,53.6 L 67.6,53.2 L 70.3,52.9 L 73.0,52.5 L 75.6,52.2 L 78.3,51.8 L 80.9,51.5 L 83.5,51.1 L 86.1,50.6 L 88.7,50.2 L 91.3,49.7 L 94.0,49.3 L 96.7,48.9 L 99.4,48.5 L 102.2,48.1 L 105.0,47.6 L 107.8,47.2 L 110.7,46.7 L 113.5,46.2 L 116.3,45.6 L 119.2,45.1 L 122.0,44.6 L 124.8,44.1 L 127.6,43.6 L 130.4,43.1 L 133.1,42.6 L 135.8,42.0 L 138.5,41.4 L 141.1,40.8 L 143.6,40.1 L 146.1,39.5 L 148.6,38.9 L 151.1,38.2 L 153.6,37.6 L 156.1,36.9 L 158.6,36.1 L 161.1,35.3 L 163.6,34.5 L 166.0,33.7 L 168.4,32.8 L 170.8,32.0 L 173.2,31.2 L 175.5,30.4 L 177.7,29.6 L 179.9,28.9 L 182.0,28.1 L 184.0,27.3 L 185.9,26.6 L 187.8,25.8 L 189.5,25.1 L 191.2,24.5 L 192.7,23.9 L 194.1,23.4 L 195.5,22.9 L 196.7,22.4 L 197.9,21.9 L 198.9,21.4 L 199.9,20.9 L 200.8,20.5 L 201.6,20.1 L 202.4,19.7 L 203.1,19.3 L 203.7,19.0 L 204.3,18.7 L 204.8,18.4 L 205.2,18.1 L 205.5,17.7 L 205.8,17.4 L 206.0,17.2 L 206.2,16.9 L 206.4,16.7 L 206.5,16.5 L 206.6,16.2 L 206.5,15.9 L 206.2,15.7 L 205.9,15.6 L 205.6,15.6 L 205.2,15.6 L 204.8,15.6 L 204.2,15.6 L 203.6,15.6 L 202.9,15.6 L 202.2,15.6 L 201.4,15.6 L 200.5,15.7 L 199.6,15.9 L 198.7,16.1 L 197.8,16.3 L 196.8,16.5 L 195.8,16.7 L 194.8,16.9 L 193.8,17.1 L 192.7,17.3 L 191.7,17.6 L 190.7,17.9 L 189.8,18.3 L 188.9,18.7 L 187.9,19.1 L 186.9,19.5 L 185.9,20.0 L 184.8,20.5 L 183.7,21.0 L 182.5,21.6 L 181.4,22.2 L 180.2,22.8 L 179.0,23.5 L 177.9,24.2 L 176.7,24.9 L 175.6,25.6 L 174.4,26.2 L 173.3,26.9 L 172.1,27.5 L 171.0,28.1 L 170.0,28.8 L 169.0,29.4 L 168.1,30.0 L 167.3,30.6 L 166.5,31.1 L 165.7,31.6 L 165.0,32.0 L 164.3,32.4 L 163.7,32.9 L 163.1,33.4 L 162.6,33.8 L 162.2,34.3 L 161.7,34.8 L 161.4,35.3 L 161.0,35.7 L 160.6,36.1 L 160.3,36.4 L 160.0,36.8 L 159.7,37.1 L 159.4,37.4 L 159.2,37.6 L 159.0,37.9 L 158.8,38.1 L 158.7,38.2 L 158.5,38.3 L 158.4,38.4 L 158.3,38.4 L 158.1,38.3 L 158.1,38.2 L 158.0,38.1 L 157.9,38.0 L 157.7,37.7 L 157.5,37.4 L 157.4,37.0 L 157.2,36.5 L 157.1,36.0 L 156.9,35.5 L 156.8,34.9 L 156.7,34.3 L 156.5,33.7 L 156.3,33.1 L 156.1,32.6 L 156.0,32.0 L 155.8,31.5 L 155.6,31.0 L 155.4,30.6 L 155.2,30.2 L 155.0,29.8 L 154.6,29.5 L 154.1,29.4 L 153.7,29.4 L 153.3,29.5 L 153.0,29.7 L 152.7,29.9 L 152.3,30.2 L 152.0,30.5 L 151.7,30.8 L 151.4,31.2 L 151.1,31.6 L 150.9,32.0 L 150.6,32.5 L 150.4,32.9 L 150.1,33.4 L 149.8,33.8 L 149.5,34.3 L 149.2,34.7 L 148.9,35.1 L 148.6,35.4 L 148.4,35.8 L 148.1,36.1 L 147.9,36.4 L 147.7,36.6 L 147.5,36.8 L 147.2,37.0 L 146.9,37.2 L 146.6,37.3 L 146.3,37.5 L 146.0,37.6 L 145.7,37.8 L 145.4,38.0 L 145.2,38.1 L 144.9,38.3 L 144.6,38.4 L 144.4,38.5 L 144.1,38.5 L 143.8,38.6 L 143.6,38.6 L 143.4,38.6 L 143.1,38.7 L 142.9,38.7 L 142.8,38.7 L 142.6,38.6 L 142.4,38.5 L 142.3,38.4 L 142.3,38.3 L 142.3,38.2 L 142.2,38.0 L 142.1,37.8 L 141.9,37.5 L 141.8,37.1 L 141.6,36.8 L 141.5,36.4 L 141.4,35.9 L 141.3,35.5 L 141.2,35.0 L 141.2,34.6 L 141.1,34.1 L 140.9,33.7 L 140.8,33.3 L 140.6,32.9 L 140.4,32.6 L 140.2,32.2 L 140.0,31.9 L 139.8,31.7 L 139.4,31.5 L 139.0,31.5 L 138.6,31.5 L 138.3,31.6 L 138.0,31.8 L 137.7,32.1 L 137.4,32.4 L 137.1,32.7 L 136.8,33.1 L 136.5,33.4 L 136.2,33.8 L 135.9,34.3 L 135.6,34.7 L 135.4,35.2 L 135.1,35.6 L 134.9,36.1 L 134.6,36.5 L 134.3,36.9 L 134.0,37.3 L 133.7,37.6 L 133.4,37.9 L 133.1,38.1 L 132.9,38.4 L 132.7,38.5 L 132.5,38.7 L 132.2,38.9 L 132.0,39.0 L 131.7,39.1 L 131.4,39.1 L 131.1,39.2 L 130.8,39.2 L 130.5,39.3 L 130.3,39.4 L 130.0,39.5 L 129.7,39.5 L 129.5,39.5 L 129.2,39.5 L 129.0,39.4 L 128.7,39.3 L 128.5,39.2 L 128.4,39.1 L 128.2,39.0 L 128.0,38.9 L 127.8,38.8 L 127.7,38.7 L 127.6,38.5 L 127.5,38.4 L 127.4,38.1 L 127.4,37.8 L 127.3,37.5 L 127.2,37.1 L 127.1,36.7 L 127.0,36.2 L 126.9,35.7 L 126.8,35.2 L 126.7,34.7 L 126.7,34.2 L 126.6,33.6 L 126.6,33.1 L 126.6,32.6 L 126.5,32.1 L 126.4,31.6 L 126.3,31.2 L 126.2,30.8 L 126.0,30.4 L 125.9,30.1 L 125.7,29.7 L 125.5,29.5 L 125.2,29.3 L 124.8,29.2 L 124.5,29.2 L 124.2,29.3 L 123.9,29.5 L 123.7,29.6 L 123.5,29.8 L 123.3,30.0 L 123.1,30.2 L 122.9,30.4 L 122.7,30.6 L 122.5,30.9 L 122.4,31.2 L 122.2,31.5 L 122.1,31.8 L 121.9,32.1 L 121.7,32.3 L 121.5,32.6 L 121.2,32.8 L 121.0,33.1 L 120.8,33.3 L 120.6,33.5 L 120.3,33.8 L 120.1,34.1 L 119.8,34.4 L 119.5,34.7 L 119.2,35.0 L 118.9,35.3 L 118.5,35.6 L 118.2,35.9 L 117.8,36.2 L 117.5,36.5 L 117.2,36.9 L 116.9,37.2 L 116.5,37.6 L 116.2,37.9 L 115.9,38.2 L 115.5,38.4 L 115.2,38.6 L 114.9,38.8 L 114.6,39.0 L 114.3,39.2 L 114.1,39.4 L 113.8,39.6 L 113.6,39.7 L 113.3,39.8 L 113.1,39.8 L 112.8,39.9 L 112.6,39.9 L 112.3,39.9 L 112.1,39.9 L 111.9,40.0 L 111.7,40.0 L 111.5,40.0 L 111.3,40.0 L 111.1,39.9 L 110.9,39.8 L 110.7,39.7 L 110.6,39.5 L 110.5,39.4 L 110.3,39.3 L 110.2,39.2 L 110.0,39.1 L 109.8,38.9 L 109.7,38.8 L 109.6,38.6 L 109.5,38.4 L 109.5,38.1 L 109.4,37.9 L 109.3,37.5 L 109.2,37.2 L 109.1,36.8 L 109.0,36.3 L 108.9,35.9 L 108.8,35.4 L 108.8,34.9 L 108.8,34.4 L 108.7,33.9 L 108.7,33.4 L 108.6,32.9 L 108.5,32.4 L 108.4,32.0 L 108.3,31.5 L 108.1,31.1 L 108.0,30.7 L 107.9,30.3 L 107.8,29.9 L 107.6,29.6 L 107.4,29.3 L 107.2,29.1 L 106.9,28.9 L 106.7,28.8 L 106.4,28.6 L 106.2,28.5 L 105.9,28.3 L 105.7,28.2 L 105.4,28.1 L 105.1,28.0 L 104.9,27.9 L 104.6,27.9 L 104.3,28.0 L 104.0,28.0 L 103.7,28.0 L 103.4,28.0 L 103.2,28.0 L 102.9,28.1 L 102.6,28.1 L 102.3,28.1 L 102.0,28.2 L 101.7,28.4 L 101.4,28.5 L 101.1,28.7 L 100.9,29.0 L 100.6,29.2 L 100.3,29.4 L 100.0,29.6 L 99.7,29.9 L 99.4,30.1 L 99.1,30.5 L 98.9,30.8 L 98.6,31.1 L 98.4,31.5 L 98.1,31.8 L 97.8,32.1 L 97.5,32.4 L 97.2,32.7 L 96.9,33.0 L 96.6,33.3 L 96.4,33.7 L 96.1,34.0 L 95.9,34.3 L 95.6,34.6 L 95.3,34.9 L 95.0,35.2 L 94.6,35.5 L 94.3,35.8 L 93.9,36.1 L 93.6,36.4 L 93.3,36.8 L 93.0,37.1 L 92.7,37.5 L 92.3,37.8 L 92.0,38.2 L 91.6,38.5 L 91.3,38.7 L 90.9,39.0 L 90.6,39.3 L 90.3,39.5 L 90.1,39.8 L 89.8,40.0 L 89.6,40.2 L 89.3,40.4 L 89.1,40.5 L 88.9,40.5 L 88.7,40.5 L 88.5,40.5 L 88.3,40.5 L 88.1,40.5 L 88.0,40.5 L 87.8,40.5 L 87.7,40.4 L 87.5,40.3 L 87.4,40.2 L 87.3,40.0 L 87.2,39.9 L 87.1,39.7 L 86.9,39.6 L 86.8,39.4 L 86.6,39.2 L 86.5,39.1 L 86.3,38.9 L 86.2,38.6 L 86.1,38.4 L 86.0,38.1 L 86.0,37.8 L 85.9,37.6 L 85.8,37.4 L 85.6,37.1 L 85.5,36.8 L 85.4,36.4 L 85.3,36.0 L 85.3,35.5 L 85.3,35.0 L 85.2,34.5 L 85.2,34.0 L 85.2,33.4 L 85.1,32.9 L 85.0,32.4 L 84.9,31.9 L 84.8,31.4 L 84.7,30.9 L 84.7,30.4 L 84.6,30.0 L 84.5,29.6 L 84.3,29.2 L 84.1,28.8 L 83.7,28.5 L 83.3,28.4 L 82.9,28.3 L 82.5,28.4 L 82.2,28.4 L 81.8,28.4 L 81.5,28.5 L 81.1,28.6 L 80.7,28.8 L 80.4,29.0 L 80.0,29.3 L 79.7,29.6 L 79.3,29.9 L 79.0,30.2 L 78.6,30.6 L 78.2,30.9 L 77.8,31.2 L 77.5,31.5 L 77.1,31.9 L 76.8,32.2 L 76.5,32.6 L 76.2,32.9 L 75.9,33.3 L 75.6,33.6 L 75.2,33.9 L 74.9,34.2 L 74.6,34.6 L 74.2,35.0 L 73.9,35.4 L 73.6,35.8 L 73.3,36.3 L 73.1,36.8 L 72.8,37.2 L 72.5,37.7 L 72.2,38.1 L 71.9,38.5 L 71.5,38.9 L 71.3,39.3 L 71.0,39.7 L 70.8,40.1 L 70.6,40.4 L 70.4,40.8 L 70.2,41.0 L 70.0,41.3 L 69.8,41.4 L 69.6,41.5 L 69.5,41.6 L 69.3,41.7 L 69.2,41.8 L 69.0,41.9 L 68.9,42.0 L 68.9,42.0 L 68.8,42.1 L 68.7,42.1 L 68.7,42.0 L 68.7,41.9 L 68.8,41.9 L 68.9,41.8 L 68.9,41.8 L 68.9,41.8 L 68.9,41.8 L 68.8,41.7 L 68.8,41.5 L 68.9,41.3 L 68.9,41.1 L 69.0,40.8 L 69.0,40.5 L 69.0,40.1 L 69.1,39.7 L 69.1,39.2 L 69.2,38.7 L 69.2,38.1 L 69.4,37.5 L 69.5,36.8 L 69.7,36.1 L 69.9,35.4 L 70.1,34.6 L 70.2,33.9 L 70.4,33.0 L 70.6,32.2 L 70.7,31.4 L 71.0,30.6 L 71.2,29.7 L 71.5,28.9 L 71.7,28.1 L 72.0,27.3 L 72.2,26.5 L 72.4,25.8 L 72.6,25.0 L 72.9,24.3 L 73.1,23.6 L 73.4,22.9 L 73.7,22.1 L 74.0,21.4 L 74.3,20.6 L 74.6,19.8 L 74.9,19.0 L 75.2,18.2 L 75.5,17.4 L 75.8,16.7 L 76.2,15.9 L 76.5,15.2 L 76.9,14.4 L 77.2,13.8 L 77.6,13.1 L 77.9,12.5 L 78.2,11.8 L 78.5,11.3 L 78.8,10.7 L 79.0,10.2 L 79.3,9.8 L 79.6,9.4 L 79.8,9.1 L 80.1,8.9 L 80.3,8.6 L 80.6,8.4 L 80.8,8.2 L 81.0,8.0 L 81.3,7.9 L 81.5,7.7 L 81.8,7.6 L 82.0,7.6 L 82.2,7.6 L 82.4,7.6 L 82.6,7.7 L 82.8,7.7 L 83.0,7.7 L 83.1,7.7 L 83.2,7.8 L 83.3,7.9 L 83.4,7.9 L 83.4,8.0 L 83.3,8.1 L 83.3,8.1 L 83.3,8.2 L 83.3,8.3 L 83.3,8.5 L 83.3,8.6 L 83.3,8.8 L 83.2,9.1 L 83.1,9.3 L 83.0,9.5 L 82.9,9.8 L 82.7,10.1 L 82.5,10.4 L 82.4,10.8 L 82.2,11.1 L 82.0,11.6 L 81.8,12.0 L 81.5,12.4 L 81.2,12.9 L 80.9,13.3 L 80.5,13.8 L 80.1,14.3 L 79.7,14.9 L 79.3,15.5 L 78.9,16.2 L 78.4,16.9 L 77.9,17.7 L 77.3,18.5 L 76.7,19.4 L 76.1,20.3 L 75.4,21.2 L 74.7,22.1 L 74.0,23.1 L 73.3,24.1 L 72.6,25.1 L 71.9,26.2 L 71.2,27.1 L 70.4,28.1 L 69.6,29.0 L 68.8,29.9 L 68.1,30.8 L 67.3,31.6 L 66.6,32.5 L 66.0,33.2 L 65.3,33.9 L 64.6,34.6 L 64.0,35.1 L 63.3,35.7 L 62.5,36.1 L 61.8,36.6 L 61.0,37.0 L 60.2,37.4 L 59.5,37.9 L 58.7,38.3 L 57.9,38.7 L 57.2,39.0 L 56.4,39.3 L 55.7,39.5 L 54.9,39.8 L 54.2,40.0 L 53.5,40.2 L 52.9,40.5 L 52.3,40.7 L 51.7,41.0 L 51.2,41.2 L 50.7,41.4 L 50.2,41.5 L 49.8,41.6 Z'
  }
];

function toSlug(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function toAlnum(str) {
  return String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

// Build fast lookup indices once per serverless warm instance
const INDEX = (() => {
  const byName = new Map();
  const bySlug = new Map();
  const byAlnum = new Map();
  for (const p of SPICERY_PRODUCTS) {
    if (!p || !p.name) continue;
    const lc = p.name.trim().toLowerCase();
    const sl = toSlug(p.name);
    const al = toAlnum(p.name);
    if (!byName.has(lc)) byName.set(lc, p);
    if (sl && !bySlug.has(sl)) bySlug.set(sl, p);
    if (al && !byAlnum.has(al)) byAlnum.set(al, p);
  }
  return { byName, bySlug, byAlnum };
})();

/** Resolve product record from SPICERY_PRODUCTS or synthesize dynamic category fallback */
export function resolveProductRecord({ slug = '', name = '', cat = '' } = {}) {
  const cleanedSlug = String(slug || '')
    .replace(/-coa\.pdf$/i, '')
    .replace(/\.pdf$/i, '')
    .trim();
  const rawName = String(name || '').split('|')[0].trim();
  const fallbackDisplay = rawName || cleanedSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || 'Spice Blend';

  const candidates = [rawName, cleanedSlug].filter(Boolean);
  for (const cand of candidates) {
    const lc = cand.toLowerCase();
    if (INDEX.byName.has(lc)) return INDEX.byName.get(lc);
    const sl = toSlug(cand);
    if (sl && INDEX.bySlug.has(sl)) return INDEX.bySlug.get(sl);
    const al = toAlnum(cand);
    if (al && INDEX.byAlnum.has(al)) return INDEX.byAlnum.get(al);
  }

  // Fuzzy containment fallback for minor title variations (e.g., parenthetical suffixes)
  const searchAl = toAlnum(rawName || cleanedSlug);
  if (searchAl.length >= 5) {
    let best = null;
    let bestDiff = Infinity;
    for (const p of SPICERY_PRODUCTS) {
      const pAl = toAlnum(p.name);
      if (pAl.includes(searchAl) || searchAl.includes(pAl)) {
        const diff = Math.abs(pAl.length - searchAl.length);
        if (diff < bestDiff) {
          bestDiff = diff;
          best = p;
        }
      }
    }
    if (best) return best;
  }

  return {
    id: 0,
    name: fallbackDisplay,
    category: cat || 'Spices',
    isJain: /jain|no onion/i.test(fallbackDisplay + ' ' + cat)
  };
}

/** Normalize non-WinAnsi characters so PDFKit standard fonts always render cleanly */
function pdfText(str) {
  return String(str ?? '')
    .replace(/\u20B9/g, 'Rs. ')
    .replace(/\u2192/g, '->')
    .replace(/[^\x09\x0A\x0D\x20-\xFF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026]/g, ' ');
}

function drawTableRow(doc, x, y, widths, cells, opts = {}) {
  const padX = opts.padX ?? 7;
  const padY = opts.padY ?? 4.5;
  const lineColor = opts.borderColor ?? '#222222';
  const fillBg = opts.fill ?? null;

  let maxH = opts.minHeight ?? 18;
  cells.forEach((cell, i) => {
    const font = cell.font || 'Times-Roman';
    const size = cell.size || 9.5;
    doc.font(font).fontSize(size);
    const h = doc.heightOfString(pdfText(cell.text), {
      width: Math.max(10, widths[i] - padX * 2),
      align: cell.align || 'left',
      lineGap: 1
    });
    if (h + padY * 2 > maxH) maxH = h + padY * 2;
  });

  if (fillBg) {
    const totalW = widths.reduce((a, b) => a + b, 0);
    doc.save().rect(x, y, totalW, maxH).fillColor(fillBg).fill().restore();
  }

  let curX = x;
  cells.forEach((cell, i) => {
    const w = widths[i];
    doc.save()
      .lineWidth(0.65)
      .strokeColor(lineColor)
      .rect(curX, y, w, maxH)
      .stroke()
      .restore();

    const font = cell.font || 'Times-Roman';
    const size = cell.size || 9.5;
    doc.font(font).fontSize(size).fillColor(cell.color || '#111111');
    const txt = pdfText(cell.text);
    const txtH = doc.heightOfString(txt, {
      width: Math.max(10, w - padX * 2),
      align: cell.align || 'left',
      lineGap: 1
    });
    const textY = opts.valign === 'top' ? y + padY : y + Math.max(padY, (maxH - txtH) / 2);
    doc.text(txt, curX + padX, textY, {
      width: Math.max(10, w - padX * 2),
      align: cell.align || 'left',
      lineGap: 1
    });
    curX += w;
  });

  return y + maxH;
}

/** Build a vector 2-page A4 Certificate of Analysis PDF Buffer */
export function buildCoaPdfBuffer(specs) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 34, bottom: 30, left: 42, right: 42 },
      info: {
        Title: pdfText(`${specs.cleanProductName || specs.productName} - Certificate of Analysis`),
        Author: '365 Spicery / RCA Laboratories',
        Subject: 'Certificate of Analysis (COA)'
      }
    });

    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const left = 42;
    const right = 595.28 - 42;
    const W = right - left; // 511.28 pt
    let y = 34;

    // 1. Top Lab Header Bar
    doc.font('Helvetica-Bold').fontSize(18).fillColor('#1A2A3A').text('RCA ', left, y, { continued: true });
    doc.font('Times-Roman').fontSize(14.5).fillColor('#444444').text('Laboratories');
    doc.font('Helvetica').fontSize(9).fillColor('#555555')
      .text('Full Service Laboratory | Established 1989', left, y + 6, { width: W, align: 'right' });

    y += 24;
    doc.save().lineWidth(1.5).strokeColor('#222222').moveTo(left, y).lineTo(right, y).stroke().restore();

    // 2. Report Title
    y += 12;
    doc.font('Times-Bold').fontSize(20).fillColor('#111111')
      .text('Analysis Report', left, y, { width: W, align: 'center' });
    y += 30;

    // 3. Client & Date Block
    const clientStartY = y;
    doc.font('Times-Bold').fontSize(10.5).fillColor('#111111').text('For,', left, y);
    y += 13;
    doc.font('Times-Bold').fontSize(10.5).text(pdfText(specs.clientName), left, y);
    y += 13;
    doc.font('Times-Roman').fontSize(9.8).fillColor('#222222')
      .text(pdfText(specs.clientAddress), left, y, { width: W * 0.66, lineGap: 1.5 });
    y = doc.y + 3;
    doc.font('Times-Bold').fontSize(9.8).fillColor('#111111').text('GSTIN: ', left, y, { continued: true });
    doc.font('Times-Roman').text(`${pdfText(specs.gstin)}   |   `, { continued: true });
    doc.font('Times-Bold').text('FSSAI: ', { continued: true });
    doc.font('Times-Roman').text(pdfText(specs.fssai));
    y = doc.y + 2;
    doc.font('Times-Roman').fontSize(9.8).fillColor('#0160c2')
      .text(pdfText(specs.contactEmail), left, y, {
        continued: true,
        underline: true,
        link: `mailto:${specs.contactEmail}`
      });
    doc.font('Times-Roman').fillColor('#222222').text(`  |  ${pdfText(specs.contactPhone)}`, {
      underline: false,
      link: null
    });

    doc.font('Times-Bold').fontSize(10.5).fillColor('#111111')
      .text(pdfText(`Print Date: ${specs.printDate}`), left, clientStartY, { width: W, align: 'right' });

    y = Math.max(doc.y + 10, clientStartY + 86);
    doc.save().lineWidth(0.7).strokeColor('#4472C4').moveTo(left, y).lineTo(right, y).stroke().restore();
    doc.save().lineWidth(0.7).strokeColor('#4472C4').moveTo(left, y + 2).lineTo(right, y + 2).stroke().restore();
    y += 10;

    // 4. Sample Metadata Grid Table
    const metaW = [W * 0.22, W * 0.28, W * 0.26, W * 0.24];
    const metaRows = [
      [
        { text: 'Description of Sample:', font: 'Times-Bold', size: 9 },
        { text: specs.productName, font: 'Times-Bold', size: 9 },
        { text: 'Date of Starting of Test:', font: 'Times-Bold', size: 9 },
        { text: specs.startDate, font: 'Times-Roman', size: 9 }
      ],
      [
        { text: 'Lot No.:', font: 'Times-Bold', size: 9 },
        { text: specs.lotNumber, font: 'Times-Bold', size: 9 },
        { text: 'Date of Completion of Test:', font: 'Times-Bold', size: 9 },
        { text: specs.completionDate, font: 'Times-Roman', size: 9 }
      ],
      [
        { text: 'Sample Qty.:', font: 'Times-Bold', size: 9 },
        { text: specs.sampleQty, font: 'Times-Roman', size: 9 },
        { text: 'Sample Condition:', font: 'Times-Bold', size: 9 },
        { text: specs.sampleCondition, font: 'Times-Bold', size: 9 }
      ],
      [
        { text: 'Mfg. Date:', font: 'Times-Bold', size: 9 },
        { text: specs.mfgDate, font: 'Times-Roman', size: 9 },
        { text: 'Best Before Date:', font: 'Times-Bold', size: 9 },
        { text: specs.bestBeforeDate, font: 'Times-Roman', size: 9 }
      ],
      [
        { text: 'Packing Mode:', font: 'Times-Bold', size: 9 },
        { text: specs.packingMode, font: 'Times-Roman', size: 9 },
        { text: 'Marking:', font: 'Times-Bold', size: 9 },
        { text: specs.marking, font: 'Times-Bold', size: 8.5 }
      ]
    ];
    for (const row of metaRows) {
      y = drawTableRow(doc, left, y, metaW, row, { padX: 6, padY: 4, minHeight: 17 });
    }

    y += 12;

    // 5. Physical & Chemical Characteristics Table (Page 1)
    const tableW = [W * 0.37, W * 0.35, W * 0.28];
    const drawCharHeader = (topY) => drawTableRow(doc, left, topY, tableW, [
      { text: 'CHARACTERISTICS', font: 'Helvetica-Bold', size: 8.5, align: 'center' },
      { text: 'RESULT', font: 'Helvetica-Bold', size: 8.5, align: 'center' },
      { text: 'TEST METHOD', font: 'Helvetica-Bold', size: 8.5, align: 'center' }
    ], { fill: '#f1f3f5', padX: 6, padY: 5, minHeight: 21 });

    y = drawCharHeader(y);
    for (const r of specs.characteristics) {
      if (y > 760) {
        doc.addPage();
        y = 38;
        y = drawCharHeader(y);
      }
      y = drawTableRow(doc, left, y, tableW, [
        { text: r.name, font: 'Times-Roman', size: 9.2 },
        { text: r.result, font: 'Times-Bold', size: 9, align: 'center' },
        { text: r.method, font: 'Times-Roman', size: 8.5, align: 'center', color: '#333333' }
      ], { padX: 6, padY: 4.5, minHeight: 20 });
    }

    // 6. Page 2: Microbiological Analysis + Signatory + Footer
    doc.addPage();
    y = 38;

    doc.save().lineWidth(0.7).strokeColor('#4472C4').moveTo(left, y).lineTo(right, y).stroke().restore();
    doc.save().lineWidth(0.7).strokeColor('#4472C4').moveTo(left, y + 2).lineTo(right, y + 2).stroke().restore();
    y += 10;

    doc.font('Times-Bold').fontSize(12).fillColor('#111111')
      .text('MICROBIOLOGICAL ANALYSIS', left, y, { width: W, align: 'center' });
    y += 22;

    y = drawTableRow(doc, left, y, tableW, [
      { text: 'TEST PARAMETERS', font: 'Helvetica-Bold', size: 8.5, align: 'center' },
      { text: 'RESULT', font: 'Helvetica-Bold', size: 8.5, align: 'center' },
      { text: 'TEST METHOD', font: 'Helvetica-Bold', size: 8.5, align: 'center' }
    ], { fill: '#f1f3f5', padX: 6, padY: 5, minHeight: 21 });

    for (const r of specs.microbiology) {
      y = drawTableRow(doc, left, y, tableW, [
        { text: r.parameter, font: 'Times-Roman', size: 9.2 },
        { text: r.result, font: 'Times-Bold', size: 9.2, align: 'center' },
        { text: r.method, font: 'Times-Roman', size: 8.5, align: 'center', color: '#333333' }
      ], { padX: 6, padY: 4.8, minHeight: 21 });
    }

    y += 28;
    doc.font('Times-Bold').fontSize(10.5).fillColor('#111111')
      .text('*** END OF REPORT ***', left, y, { width: W, align: 'center' });

    // Signature Block (right-aligned)
    y += 26;
    const sigBoxW = 190;
    const sigBoxX = right - sigBoxW;
    doc.save();
    doc.translate(sigBoxX + 10, y);
    doc.scale(0.8);
    for (const sp of SIG_PATHS) {
      doc.path(sp.d).fillColor(sp.color).fill();
    }
    doc.restore();

    const lineY = y + 54;
    doc.save()
      .lineWidth(0.8)
      .strokeColor('#666666')
      .dash(3, { space: 2 })
      .moveTo(sigBoxX, lineY)
      .lineTo(right, lineY)
      .stroke()
      .undash()
      .restore();

    doc.font('Times-Bold').fontSize(9.5).fillColor('#111111')
      .text('AUTHORISED SIGNATORY', sigBoxX, lineY + 6, { width: sigBoxW, align: 'center' });

    // Page 2 Footer Address
    const footerY = 775;
    doc.save().lineWidth(0.6).strokeColor('#dddddd').moveTo(left, footerY).lineTo(right, footerY).stroke().restore();
    doc.font('Helvetica').fontSize(8.5).fillColor('#555555')
      .text('522, Milan Industrial, Near Cotton Green, Abhayudaya Nagar, Mumbai 400033, Maharashtra, India', left, footerY + 8, {
        width: W,
        align: 'center'
      });

    doc.end();
  });
}

export default async function handler(req, res) {
  try {
    const q = req.query || {};
    const product = resolveProductRecord({
      slug: q.slug || '',
      name: q.name || q.product || q.coa || '',
      cat: q.cat || q.type || ''
    });

    const specs = generateDefaultSpecs(product);
    const pdfBuf = await buildCoaPdfBuffer(specs);

    const fileBase = toSlug(specs.cleanProductName || specs.productName || 'product') || 'product';
    const filename = `${fileBase}-coa.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
    res.setHeader('Content-Length', String(pdfBuf.length));
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
    res.status(200).send(pdfBuf);
  } catch (err) {
    console.error('COA PDF generation error:', err);
    res.status(500).setHeader('Content-Type', 'text/plain; charset=utf-8').send('Failed to generate COA PDF.');
  }
}
