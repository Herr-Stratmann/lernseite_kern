// Muss vor dem Kern-Code laufen (wird in main.js zuerst importiert): richtet Lernstand und Daten ein.
import { initSite } from '../core/js/runtime.js';
import { config } from './site.config.js';
initSite(config);
