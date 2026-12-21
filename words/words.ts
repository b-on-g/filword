namespace $ {

	export type $bog_filword_words_role = {
		roles: string[]
		character: { russian: string | null } | null
	}

	export class $bog_filword_words extends $mol_object {

		static stop() {
			return /ху[йеёия]|пизд|[её]б[аулн]|бля|жоп|^ср[аеу]|ссат|ссыкот|ссан|муд[аоя]|дроч|пид[оа]р|гандон|шлюх|залуп|минет|фап|п[её]рд|говн|манд[аоу]|елд|трах|порн|лоли|яой|эччи|хентай|задрот|сос[ау]т|сиськ|педик|нигер|секс|сперм/
		}

		static normalize( title: string ) {
			if( !/^[а-яё]{3,12}$/i.test( title ) ) return ''
			const word = title.toLowerCase()
			if( this.stop().test( word ) ) return ''
			return word.toUpperCase()
		}

		static clean( titles: readonly string[] ) {
			return [ ... new Set( titles.map( title => this.normalize( title ) ).filter( Boolean ) ) ]
		}

		@ $mol_mem
		static slang() {
			return this.clean( $bog_filword_dict_slang )
		}

		@ $mol_mem
		static anime() {
			return this.clean( $bog_filword_dict_anime )
		}

		static shiki() {
			return 'https://shikimori.io/api/'
		}

		static shiki_gap() {
			return 700
		}

		static shiki_ttl() {
			return 7 * 24 * 60 * 60 * 1000
		}

		static shiki_tries() {
			return 4
		}

		static shiki_next = 0

		@ $mol_mem_key
		static shiki_slot( [ path, attempt ]: readonly [ string, number ] ) {
			const slot = Math.max( Date.now() + attempt * 2000, this.shiki_next )
			this.shiki_next = slot + this.shiki_gap()
			return slot
		}

		static shiki_key( path: string ) {
			return 'bog_filword_shiki:' + path
		}

		@ $mol_action
		static shiki_save( path: string, data: unknown ) {
			this.$.$mol_state_local.value( this.shiki_key( path ), { time: Date.now(), data } )
		}

		@ $mol_mem_key
		static shiki_json( path: string ): unknown {

			const cached = this.$.$mol_state_local.value( this.shiki_key( path ) ) as { time: number, data: unknown } | null
			if( cached && Date.now() - cached.time < this.shiki_ttl() ) return cached.data

			for( let attempt = 0; ; ++attempt ) {

				const delay = this.shiki_slot([ path, attempt ]) - Date.now()
				if( delay > 0 ) this.$.$mol_wait_timeout( delay )

				try {
					const data = this.$.$mol_fetch.json( this.shiki() + path )
					this.shiki_save( path, data )
					return data
				} catch( error ) {
					if( $mol_promise_like( error ) ) $mol_fail_hidden( error )
					if( attempt + 1 >= this.shiki_tries() ) $mol_fail_hidden( error )
				}

			}

		}

		@ $mol_mem_key
		static fandoms( query: string ) {

			if( query ) this.$.$mol_wait_timeout( 400 )

			const params = new URLSearchParams({ order: 'popularity', limit: '50' })
			if( query ) params.set( 'search', query )

			const list = this.shiki_json( 'animes?' + params ) as { id: number, russian: string, name: string }[]

			return Object.fromEntries( list.map( anime => [ String( anime.id ), anime.russian || anime.name ] ) )
		}

		@ $mol_mem_key
		static fandom_info( id: string ) {
			return this.shiki_json( `animes/${ id }` ) as {
				russian: string
				name: string
				franchise: string | null
			}
		}

		@ $mol_mem_key
		static heroes( id: string ): readonly string[] {

			const roles = this.shiki_json( `animes/${ id }/roles` ) as $bog_filword_words_role[]
			const main = [] as string[]
			const rest = [] as string[]

			for( const role of roles ) {
				const names = ( role.character?.russian ?? '' ).split( /[\s-]+/ )
				if( names.some( name => /^[а-яё]/.test( name ) ) ) continue
				if( role.roles.includes( 'Main' ) ) main.push( ... names )
				else rest.push( ... names )
			}

			return [ ... main, ... rest ]
		}

		static wikis(): Record< string, readonly [ string, ... string[] ] > {
			return {
				naruto: [ 'naruto', 'Дзюцу' ],
				bleach: [ 'bleach', 'Приёмы' ],
				jujutsu_kaisen: [ 'jujutsu-kaisen', 'Техники' ],
				demon_slayer: [ 'kimetsu-no-yaiba', 'Демоны' ],
				boku_no_hero_academia: [ 'myheroacademia', 'Причуды' ],
				chainsaw_man: [ 'chainsaw-man', 'Демоны' ],
				pokemon: [ 'pokemon', 'Покемоны' ],
			}
		}

		static wiki_uri( wiki: string, category: string, next: string ) {

			const params = new URLSearchParams({
				action: 'query',
				list: 'categorymembers',
				cmtitle: 'Категория:' + category,
				cmtype: 'page',
				cmnamespace: '0',
				cmlimit: '500',
				format: 'json',
				origin: '*',
			})
			if( next ) params.set( 'cmcontinue', next )

			return `https://${ wiki }.fandom.com/ru/api.php?${ params }`
		}

		@ $mol_mem_key
		static wiki_titles( [ wiki, category ]: readonly [ string, string ] ) {

			const titles = [] as string[]
			let next = ''

			for( let page = 0; page < 6; ++page ) {
				const res = this.$.$mol_fetch.json( this.wiki_uri( wiki, category, next ) ) as {
					query?: { categorymembers: { title: string }[] }
					continue?: { cmcontinue: string }
				}
				titles.push( ... ( res.query?.categorymembers ?? [] ).map( member => member.title ) )
				next = res.continue?.cmcontinue ?? ''
				if( !next ) break
			}

			return titles
		}

		@ $mol_mem_key
		static terms( id: string ): readonly string[] {

			try {

				const wiki = this.wikis()[ this.fandom_info( id ).franchise ?? '' ]
				if( !wiki ) return [] as string[]

				const [ host, ... categories ] = wiki
				return $mol_wire_race( ... categories.map( category => ()=> this.wiki_titles([ host, category ]) ) ).flat()

			} catch( error ) {
				if( $mol_promise_like( error ) ) $mol_fail_hidden( error )
				return [] as string[]
			}

		}

		@ $mol_mem_key
		static fandom( id: string ): readonly string[] {
			const [ heroes, terms ] = $mol_wire_race( ()=> this.heroes( id ), ()=> this.terms( id ) )
			return this.clean([ ... heroes, ... terms ])
		}

		@ $mol_mem_key
		static fandom_safe( id: string ): readonly string[] {
			try {
				return this.fandom( id )
			} catch( error ) {
				if( $mol_promise_like( error ) ) $mol_fail_hidden( error )
				return [] as string[]
			}
		}

		@ $mol_mem_key
		static fandom_title( id: string ): string {
			try {
				return this.fandom_info( id ).russian
			} catch( error ) {
				if( $mol_promise_like( error ) ) $mol_fail_hidden( error )
				return '#' + id
			}
		}

	}

}
