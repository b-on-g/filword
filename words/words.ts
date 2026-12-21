namespace $ {

	export type $bog_filword_words_topic = 'anime' | 'slang'

	export class $bog_filword_words extends $mol_object {

		static api() {
			return 'https://ru.wiktionary.org/w/api.php'
		}

		static anime_categories() {
			return [ 'Жаргон анимешников/ru', 'Аниме/ru' ]
		}

		static slang_categories() {
			return [ 'Молодёжные выражения/ru' ]
		}

		static rude_categories() {
			return [ 'Грубые выражения/ru', 'Вульгаризмы/ru', 'Обсценная лексика/ru' ]
		}

		static stop() {
			return /ху[йеёия]|пизд|[её]б[аулн]|бля|жоп|^ср[аеу]|ссат|ссыкот|ссан|муд[аоя]|дроч|пид[оа]р|гандон|шлюх|залуп|минет|фап|п[её]рд|говн|манд[аоу]|елд|трах|порн|лоли|яой|эччи|хентай|аскофаг|задрот|сос[ау]т|сиськ|педик|гей|нигер|яйк|секс|сперм|бухл|нарк/
		}

		static uri( category: string, next: string ) {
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
			return this.api() + '?' + params
		}

		@ $mol_mem_key
		static titles( category: string ) {

			const titles = [] as string[]
			let next = ''

			for( let page = 0; page < 5; ++page ) {
				const res = this.$.$mol_fetch.json( this.uri( category, next ) ) as {
					query?: { categorymembers: { title: string }[] }
					continue?: { cmcontinue: string }
				}
				titles.push( ... ( res.query?.categorymembers ?? [] ).map( member => member.title ) )
				next = res.continue?.cmcontinue ?? ''
				if( !next ) break
			}

			return titles
		}

		static normalize( title: string ) {
			if( !/^[а-яё]{3,10}$/i.test( title ) ) return ''
			const word = title.toLowerCase()
			if( this.stop().test( word ) ) return ''
			return word.toUpperCase()
		}

		@ $mol_mem_key
		static collect( categories: readonly string[] ) {
			const lists = $mol_wire_race( ... categories.map( category => ()=> this.titles( category ) ) )
			return lists.flat()
		}

		@ $mol_mem
		static rude() {
			return new Set( this.collect( this.rude_categories() ).map( title => title.toLowerCase() ) )
		}

		static shiki() {
			return 'https://shikimori.io/api/'
		}

		static shiki_top() {
			return 10
		}

		@ $mol_mem
		static heroes() {

			try {

				const top = this.$.$mol_fetch.json( this.shiki() + `animes?order=popularity&limit=${ this.shiki_top() }` ) as {
					id: number
					russian: string
				}[]

				const names = top
					.map( anime => anime.russian.replace( /[!?.]+$/, '' ) )
					.filter( title => !/\s/.test( title ) )

				for( const anime of top ) {
					const roles = this.$.$mol_fetch.json( this.shiki() + `animes/${ anime.id }/roles` ) as {
						roles: string[]
						character: { russian: string | null } | null
					}[]
					for( const role of roles ) {
						if( !role.roles.includes( 'Main' ) ) continue
						names.push( ... ( role.character?.russian ?? '' ).split( /\s+/ ) )
					}
				}

				return names

			} catch( error ) {
				if( $mol_promise_like( error ) ) $mol_fail_hidden( error )
				return [] as string[]
			}

		}

		@ $mol_mem_key
		static list( topic: $bog_filword_words_topic ) {

			const [ rude, titles ] = $mol_wire_race(
				()=> this.rude(),
				()=> topic === 'anime'
					? $mol_wire_race( ()=> this.collect( this.anime_categories() ), ()=> this.heroes() ).flat()
					: this.collect( this.slang_categories() ),
			)

			const words = titles
				.filter( title => !rude.has( title.toLowerCase() ) )
				.map( title => this.normalize( title ) )
				.filter( Boolean )

			return [ ... new Set( words ) ]
		}

	}

}
