import {Map} from './components/Map';
import {Sidebar} from './components/Sidebar';
import {TopNavigation} from './components/TopNavigation';
import './styles/App.css';

export default function App() {
    return (
        <div className="app-shell">
            <TopNavigation/>
            <main id="map" className="main-content">
                <Map/>
                <Sidebar/>
            </main>
        </div>
    );
}
