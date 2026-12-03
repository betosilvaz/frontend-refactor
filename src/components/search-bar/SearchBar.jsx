import styles from './SearchBar.module.css';

import { Search as SearchIcon } from 'lucide-react';

export default function SearchBar({ onSubmit, placeholder = "Pesquise por endereços" }) {
    return (
        <form className={styles.searchBar} onSubmit={onSubmit} >
            <input type="text" name="query" placeholder={placeholder} />
            <button type="submit">
                <SearchIcon />
            </button>
        </form>
    )
}