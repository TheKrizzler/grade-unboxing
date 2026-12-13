import { openCase } from '@/lib/case-animation';
import { observeGrades } from '@/lib/grade-spans';
import './style.css';

export default defineContentScript({
  matches: ['https://fsweb.no/studentweb/resultater.jsf*'],
  main() {
    observeGrades(openCase);
  },
});
