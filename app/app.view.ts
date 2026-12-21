namespace $.$$ {

	export class $bog_filword_app extends $.$bog_filword_app {

		theme_dark() {
			return this.$.$mol_print.active() ? '$mol_theme_light' : super.theme_dark()
		}

		size() {
			return Number( this.size_option() )
		}

		@ $mol_mem
		seed( next = 0 ) {
			return next
		}

		@ $mol_mem
		pool() {

			this.seed()

			const words = this.$.$bog_filword_words
			const topic = this.topic()
			if( topic === 'anime' || topic === 'slang' ) return $mol_array_shuffle( words.list( topic ) )

			const [ anime, slang ] = $mol_wire_race(
				()=> $mol_array_shuffle( words.list( 'anime' ) ),
				()=> $mol_array_shuffle( words.list( 'slang' ) ),
			)

			const mix = [] as string[]
			for( let index = 0; index < Math.max( anime.length, slang.length ); ++index ) {
				if( index < anime.length ) mix.push( anime[ index ] )
				if( index < slang.length ) mix.push( slang[ index ] )
			}

			return mix
		}

		@ $mol_mem
		field() {
			return $bog_filword_grid( this.pool(), this.size() )
		}

		@ $mol_mem
		owner() {
			const owner = [] as number[]
			this.field().placed.forEach( ( item, index )=> item.cells.forEach( cell => owner[ cell ] = index ) )
			return owner
		}

		@ $mol_mem
		rows() {
			return Array.from( { length: this.size() }, ( _, row )=> this.Row( row ) )
		}

		cells( row: number ) {
			return Array.from( { length: this.size() }, ( _, col )=> this.Cell([ row, col ]) )
		}

		cell( [ row, col ]: readonly [ number, number ] ) {
			return row * this.size() + col
		}

		letter( id: readonly [ number, number ] ) {
			return this.field().letters[ this.cell( id ) ]
		}

		cell_answer( id: readonly [ number, number ] ) {
			return this.answers()
		}

		cell_hue( id: readonly [ number, number ] ) {
			return `${ this.owner()[ this.cell( id ) ] * 137.5 % 360 }deg`
		}

		@ $mol_mem
		words() {
			return this.field().placed.map( item => item.word ).sort()
		}

		word_list() {
			return this.words().map( ( _, index )=> this.Word( index ) )
		}

		word( index: number ) {
			return this.words()[ index ]
		}

		shuffle() {
			this.seed( this.seed() + 1 )
		}

		print() {
			this.$.$mol_dom_context.print()
		}

	}

}
