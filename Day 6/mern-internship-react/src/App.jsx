
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import StatsSection from './components/StatsSection';
import JobList from './components/JobList';
import CompanySection from './components/CompanySection';
import CallToAction from './components/CallToAction';
import Footer from './components/Footer';

import './CareerConnect.css';

function App() {
    return (
        <>
            <Header />

            <main>
                <HeroSection />

                <StatsSection />

                <JobList />

                <CompanySection />

                <CallToAction />
            </main>

            <Footer />
        </>
    );
}

export default App;
